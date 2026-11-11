"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useId, useRef, useState } from "react";
import { billingClient } from "@/lib/postparse/analyze-client";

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
      const result = await billingClient.checkout();
      setMessage(result.message);
    } catch {
      setMessage(
        "The checkout preview could not open. Payments are not enabled in this preview. Please try again.",
      );
    } finally {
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
            Opening preview
            <LoaderCircle
              aria-hidden="true"
              className="size-4 motion-safe:animate-spin"
            />
          </>
        ) : (
          <>
            Preview Pro checkout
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
        {message || "Preview mode. No payment or subscription will be created."}
      </p>
    </div>
  );
}
