"use client";
import { useState } from "react";
import { ArrowRight, Mail, ScanLine } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/postparse/analyze-client";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function signIn(provider: "email" | "google") {
    setBusy(true);
    try {
      const result = await authClient.signIn(provider, email);
      setMessage(result.message);
    } catch {
      setMessage("We could not start sign-in. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function demo() {
    setBusy(true);
    await authClient.enterDemo();
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.assign(
      next && /^\/app(?:\/|$)/.test(next) && !next.includes("\\")
        ? next
        : "/app",
    );
  }
  return (
    <main className="bg-muted/40 py-16 sm:py-24">
      <div className="container-page grid items-center gap-12 md:grid-cols-2">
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
        <section className="panel shadow-sm">
          <h2 className="text-2xl font-semibold tracking-tight">
            Welcome to PostParse
          </h2>
          <p className="muted mt-2">
            Sign in without another password to remember.
          </p>
          <form
            className="mt-8 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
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
              onChange={(e) => setEmail(e.target.value)}
            />
            <button className="button-primary w-full" disabled={busy}>
              <Mail size={17} />
              Send me a sign-in link
            </button>
          </form>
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
            Continue with Google
          </button>
          <p role="status" className="mt-4 text-sm text-primary-deep">
            {message}
          </p>
          <div className="mt-6 rounded-xl bg-muted p-4 text-sm">
            <p className="font-semibold">Explore the preview</p>
            <p className="muted mt-1">
              Sign-in is not connected yet. The demo uses fictional data, not
              your documents.
            </p>
            <button
              className="mt-3 flex min-h-11 items-center gap-2 font-semibold text-primary-deep"
              disabled={busy}
              onClick={() => void demo()}
            >
              Continue in demo mode <ArrowRight size={16} />
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
