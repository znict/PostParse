"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useId, useRef, useState } from "react";
import { ApiClientError, billingClient } from "@/lib/postparse/analyze-client";

export function CheckoutButton() {
  const messageId = useId();
  const inFlight = useRef(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function handleCheckout() {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setMessage("");

    try {
      const { url } = await billingClient.checkout();
      window.location.assign(url);
    } catch (cause) {
      if (cause instanceof ApiClientError) {
        if (cause.code === "UNAUTHENTICATED") {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Full navigation is required so Auth.js can evaluate the session cookie.
          window.location.assign("/signin?next=/pricing");
          return;
        }
        setMessage(cause.message);
      } else {
        setMessage("We could not open checkout. Please try again.");
      }
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        className="button-primary min-h-12 w-full justify-center gap-2 disabled:cursor-wait disabled:opacity-70"
        onClick={handleCheckout}
        disabled={pending}
        aria-busy={pending}
        aria-describedby={messageId}
      >
        {pending ? (
          <>
            Opening checkout
            <LoaderCircle
              aria-hidden="true"
              className="size-4 motion-safe:animate-spin"
            />
          </>
        ) : (
          <>
            Upgrade to Pro
            <ArrowRight aria-hidden="true" className="size-4" />
          </>
        )}
      </button>
      <p
        id={messageId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="mt-3 text-sm leading-relaxed text-muted-foreground"
      >
        {message ||
          "Secure checkout by Stripe. Cancel anytime from your account."}
      </p>
    </div>
  );
}
