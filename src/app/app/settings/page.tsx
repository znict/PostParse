"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Download,
  LoaderCircle,
  LogOut,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  accountClient,
  ApiClientError,
  authClient,
} from "@/lib/postparse/analyze-client";

export default function SettingsPage() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function deleteAccount() {
    if (busy || confirmText !== "DELETE") return;
    setBusy(true);
    setError("");
    try {
      await accountClient.deleteAccount();
      // Full navigation so Auth.js re-evaluates the deleted session cookie.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- The session no longer exists; a client-side route push would keep stale state.
      window.location.assign("/signin?deleted=1");
    } catch (cause) {
      setError(
        cause instanceof ApiClientError
          ? cause.message
          : "We could not delete your account. Please try again.",
      );
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[70vh] bg-muted/40 py-10">
      <div className="container-page max-w-3xl">
        <Link
          className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"
          href="/app"
        >
          <ArrowLeft size={16} />
          Your dashboard
        </Link>
        <p className="eyebrow">Settings</p>
        <h1 className="section-title">Your account, your call.</h1>
        <p className="muted mt-3">
          Download a copy of your data, sign out, or delete your account.
        </p>

        <section className="panel mt-8">
          <h2 className="text-xl font-semibold">Download your data</h2>
          <p className="muted mt-2 text-sm">
            Get a JSON file with your account details, document list, and every
            analysis we have saved for you.
          </p>
          <a
            className="button-secondary mt-5"
            href="/api/account/export"
            download
          >
            <Download size={17} />
            Download my data
          </a>
        </section>

        <section className="panel mt-6">
          <h2 className="text-xl font-semibold">Sign out</h2>
          <p className="muted mt-2 text-sm">
            You can sign back in any time with a link sent to your email.
          </p>
          <button
            className="button-secondary mt-5"
            onClick={() => void authClient.signOut()}
          >
            <LogOut size={17} />
            Sign out
          </button>
        </section>

        <section className="panel mt-6 border-accent/40">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <ShieldAlert className="text-primary-deep" size={20} />
            Delete your account
          </h2>
          <p className="muted mt-2 text-sm">
            This permanently deletes your account, every uploaded document,
            every analysis, and your usage history. It cannot be undone. You
            can download a copy of your data first.
          </p>
          <p className="mt-3 rounded-xl bg-accent/20 p-4 text-sm">
            <strong>Subscriptions bought in the App Store or Google Play are
            not canceled here.</strong>{" "}
            Cancel the subscription in the store before you delete your
            account, or billing will continue.
          </p>
          <button
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-accent px-6 py-3 text-sm font-semibold text-primary-deep transition hover:bg-accent/20"
            onClick={() => {
              setError("");
              setConfirmText("");
              setConfirmOpen(true);
            }}
          >
            <Trash2 size={17} />
            Delete my account
          </button>
        </section>

        <p className="mt-8 border-t pt-5 text-sm text-muted-foreground">
          Questions about your data? Email{" "}
          <a className="underline" href="mailto:hello@postparse.app">
            hello@postparse.app
          </a>
          .
        </p>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete your account?</DialogTitle>
            <DialogDescription>
              Your documents and analyses are removed permanently. This cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <ul className="muted list-disc space-y-1 pl-5 text-sm">
            <li>Every uploaded document is deleted from our storage.</li>
            <li>Every analysis and its deadlines are deleted.</li>
            <li>
              App Store or Google Play subscriptions are not canceled. Cancel
              them in the store first.
            </li>
          </ul>
          <div className="mt-5 space-y-2">
            <Label htmlFor="confirm-delete">Type DELETE to confirm</Label>
            <Input
              id="confirm-delete"
              autoComplete="off"
              value={confirmText}
              onChange={(event) => setConfirmText(event.target.value)}
            />
          </div>
          {error ? (
            <p role="alert" className="mt-3 rounded-lg bg-accent/20 p-3 text-sm">
              {error}
            </p>
          ) : null}
          <DialogFooter className="mt-6">
            <button
              className="button-secondary"
              onClick={() => setConfirmOpen(false)}
              disabled={busy}
            >
              Cancel
            </button>
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary-deep px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-deep/90 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => void deleteAccount()}
              disabled={busy || confirmText !== "DELETE"}
            >
              {busy ? (
                <>
                  Deleting
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 motion-safe:animate-spin"
                  />
                </>
              ) : (
                <>
                  <Trash2 size={16} />
                  Delete account
                </>
              )}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
