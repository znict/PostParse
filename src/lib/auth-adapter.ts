import type { Adapter, AdapterAccount } from "next-auth/adapters";
import { db } from "@/lib/db";

function accountString(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

export function createAuthAdapter(): Adapter {
  return {
    async createUser(user) {
      return db.user.create({
        data: {
          id: user.id,
          email: user.email,
          name: user.name ?? null,
          image: user.image ?? null,
          emailVerified: user.emailVerified ?? null,
        },
      });
    },

    async getUser(id) {
      return db.user.findUnique({ where: { id } });
    },

    async getUserByEmail(email) {
      return db.user.findUnique({ where: { email } });
    },

    async getUserByAccount({ provider, providerAccountId }) {
      const account = await db.account.findUnique({
        where: {
          provider_providerAccountId: { provider, providerAccountId },
        },
        include: { user: true },
      });
      return account?.user ?? null;
    },

    async updateUser(user) {
      return db.user.update({
        where: { id: user.id },
        data: {
          ...(user.email !== undefined ? { email: user.email } : {}),
          ...(user.name !== undefined ? { name: user.name } : {}),
          ...(user.image !== undefined ? { image: user.image } : {}),
          ...(user.emailVerified !== undefined
            ? { emailVerified: user.emailVerified }
            : {}),
        },
      });
    },

    async linkAccount(account: AdapterAccount) {
      await db.account.create({
        data: {
          userId: account.userId,
          type: account.type,
          provider: account.provider,
          providerAccountId: account.providerAccountId,
          refresh_token: accountString(account.refresh_token),
          access_token: accountString(account.access_token),
          expires_at:
            typeof account.expires_at === "number" ? account.expires_at : null,
          token_type: accountString(account.token_type),
          scope: accountString(account.scope),
          id_token: accountString(account.id_token),
          session_state: accountString(account.session_state),
        },
      });
      return account;
    },

    async createVerificationToken(verificationToken) {
      const token = await db.verificationToken.create({
        data: verificationToken,
      });
      return token;
    },

    async useVerificationToken({ identifier, token }) {
      const record = await db.verificationToken.findUnique({
        where: { identifier_token: { identifier, token } },
      });
      if (!record) return null;

      await db.verificationToken.delete({
        where: { identifier_token: { identifier, token } },
      });
      return record;
    },
  };
}
