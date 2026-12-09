"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError, authClient } from "@/lib/postparse/analyze-client";

function GoogleG({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export function SignInForm({
  callbackUrl,
  googleEnabled,
  initialError,
}: {
  callbackUrl: string;
  googleEnabled: boolean;
  initialError: string | null;
}) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(initialError ?? "");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function signIn(provider: "email" | "google") {
    setBusy(true);
    setMessage("");
    setSent(false);
    try {
      await authClient.signIn(provider, { email, callbackUrl });
      if (provider === "email")
        setMessage(
          "Check your inbox. If the address is correct, a sign-in link is on its way.",
        );
      setSent(provider === "email");
    } catch (error) {
      if (error instanceof ApiClientError) setMessage(error.message);
      else if (error instanceof Error && error.message) setMessage(error.message);
      else setMessage("We could not start sign-in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel shadow-sm">
      <h2 className="text-2xl font-semibold tracking-tight">
        Welcome to PostParse
      </h2>
      <p className="muted mt-2">Sign in without another password to remember.</p>
      <div className="mt-5 rounded-xl bg-primary/5 p-4 text-xs leading-relaxed text-primary-deep">
        <p className="font-bold uppercase tracking-[0.14em]">
          What we collect
        </p>
        <p className="mt-2">
          Your sign-in email, the documents you upload, and the analysis we
          generate for them. Your document is sent to our AI provider to be
          decoded and stored privately for your account.
        </p>
        <Link className="mt-2 inline-block font-semibold underline" href="/privacy">
          Read the Privacy Policy
        </Link>
      </div>
      <form
        className="mt-8 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void signIn("email");
        }}
      >
        <Label htmlFor="email">Email address</Label>
        <Input
          className="h-12"
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-describedby="signin-status"
        />
        <button className="button-primary w-full" disabled={busy}>
          <Mail size={17} />
          {busy ? "Sending…" : "Send me a sign-in link"}
        </button>
      </form>
      {googleEnabled ? (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
          <button
            className="button-secondary w-full"
            disabled={busy}
            onClick={() => void signIn("google")}
          >
            <GoogleG className="size-[18px] shrink-0" />
            Continue with Google
          </button>
        </>
      ) : null}
      <p
        id="signin-status"
        role="status"
        aria-live="polite"
        className={`mt-4 text-sm ${sent ? "text-primary-deep" : "text-muted-foreground"}`}
      >
        {message}
      </p>
      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
        By signing in you agree to our{" "}
        <Link className="underline" href="/terms">
          Terms of Use
        </Link>{" "}
        and acknowledge our{" "}
        <Link className="underline" href="/privacy">
          Privacy Policy
        </Link>
        .
      </p>
    </section>
  );
}
