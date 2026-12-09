import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { createAuthAdapter } from "@/lib/auth-adapter";
import { db } from "@/lib/db";
import { captureEvent } from "@/lib/analytics";
import { captureServerError } from "@/lib/observability";

const providers: NextAuthConfig["providers"] = [];

const resendKey = process.env.RESEND_API_KEY?.trim();
const emailFrom = process.env.EMAIL_FROM?.trim();
if (resendKey && emailFrom) {
  providers.push(
    Resend({
      apiKey: resendKey,
      from: emailFrom,
    }),
  );
}

const googleId =
  process.env.AUTH_GOOGLE_ID?.trim() ?? process.env.GOOGLE_CLIENT_ID?.trim();
const googleSecret =
  process.env.AUTH_GOOGLE_SECRET?.trim() ??
  process.env.GOOGLE_CLIENT_SECRET?.trim();
if (googleId && googleSecret) {
  providers.push(
    Google({
      clientId: googleId,
      clientSecret: googleSecret,
      // Google only returns verified emails, so a Google sign-in may safely
      // attach to an existing user created via the email magic link. Without
      // this, the same email gets OAuthAccountNotLinked and Google is unusable.
      allowDangerousEmailAccountLinking: true,
    }),
  );
}

export const authConfig = {
  adapter: createAuthAdapter(),
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers,
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.userId = user.id;
      return token;
    },
    session({ session, token }) {
      const userId = typeof token.userId === "string" ? token.userId : null;
      if (userId) session.user.id = userId;
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      if (!user.id) return;
      await db.subscription.upsert({
        where: { userId: user.id },
        create: { userId: user.id },
        update: {},
      });
      await captureEvent(user.id, "signup", { plan: "free" });
    },
  },
  logger: {
    error(error) {
      captureServerError(error, {
        requestId: crypto.randomUUID(),
        route: "auth",
      });
    },
    warn() {},
    debug() {},
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
