import { ScanLine } from "lucide-react";
import { SignInForm } from "./signin-form";

const AUTH_ERRORS: Record<string, string> = {
  AccessDenied:
    "That sign-in was cancelled. Try again or use a different method.",
  Configuration:
    "Sign-in is not fully configured yet. Please contact support if this continues.",
  Verification:
    "That sign-in link has expired. Enter your email to get a new one.",
  OAuthAccountNotLinked:
    "This email already has an account. Sign in with an email link, then choose Google next time.",
  OAuthSignin: "Google sign-in didn't start. Please try again.",
  OAuthCallback: "Google sign-in didn't finish. Please try again.",
  OAuthCallbackError: "Google sign-in didn't finish. Please try again.",
  CallbackRouteError: "Google sign-in didn't finish. Please try again.",
};

function safeCallbackUrl(next: string | undefined): string {
  if (!next) return "/app";
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\"))
    return "/app";
  if (next !== "/app" && !next.startsWith("/app/")) return "/app";
  return next;
}

export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  const googleEnabled = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
  );
  const initialError = params.deleted
    ? "Your account and its data have been deleted."
    : params.error
      ? (AUTH_ERRORS[params.error] ??
        "We could not complete sign-in. Please try again.")
      : null;

  return (
    <main className="bg-muted/40 pt-8 pb-16 sm:pb-24">
      <div className="container-page grid gap-12 md:grid-cols-2 md:items-start">
        <section>
          <p className="eyebrow">Less confusion. More confidence.</p>
          <h1 className="heading-display">
            Your next step
            <br />
            starts here.
          </h1>
          <p className="muted mt-6 max-w-md text-lg">
            Make sense of the bills and letters on your kitchen table. One clear
            explanation at a time.
          </p>
          <div className="mt-8 flex items-center gap-3 text-sm">
            <ScanLine className="text-primary-deep" />3 free analyses each
            month. No card needed.
          </div>
        </section>
        <SignInForm
          callbackUrl={safeCallbackUrl(params.next)}
          googleEnabled={googleEnabled}
          initialError={initialError}
        />
      </div>
    </main>
  );
}
