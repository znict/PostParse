"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

function deepLinkUrl(token: string) {
  return `postparse://auth?token=${token}`;
}

export function MobileLinkHandoff({ token }: { token: string | null }) {
  const attempted = useRef(false);

  useEffect(() => {
    if (!token || attempted.current) return;
    attempted.current = true;
    window.location.href = deepLinkUrl(token);
  }, [token]);

  return (
    <main className="bg-muted/40 pt-16 pb-24">
      <div className="container-page max-w-lg">
        <div className="rounded-2xl border bg-card p-8 shadow-sm">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10">
            <Smartphone className="size-6 text-primary" />
          </div>
          <h1 className="heading-display mt-6 text-center text-3xl">
            {token
              ? "Open this in the PostParse app"
              : "This link is incomplete"}
          </h1>
          {token ? (
            <>
              <p className="muted mt-4 text-center">
                Your sign-in link opens PostParse on your phone automatically.
              </p>
              <Button
                className="mt-6 w-full"
                onClick={() => {
                  window.location.href = deepLinkUrl(token);
                }}
              >
                Open in PostParse
              </Button>
              <p className="muted mt-6 text-sm text-center">
                Nothing happened? Install PostParse on your phone, open the
                email there, and tap the link again.
              </p>
            </>
          ) : (
            <p className="muted mt-4 text-center">
              This sign-in link is missing its code. Request a new link from the
              PostParse app on your phone.
            </p>
          )}
        </div>
        <p className="muted mt-8 text-center text-sm">
          On a computer instead?{" "}
          <Link
            href="/signin"
            className="text-primary underline underline-offset-4"
          >
            Continue on the web
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
