import type { Metadata } from "next";
import { TryClient } from "./try-client";

export const metadata: Metadata = {
  title: "Try PostParse free — no account needed",
  description:
    "Snap any bill. Decode it in seconds. Try one free analysis without creating an account.",
};

export default function TryPage() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || null;
  return <TryClient turnstileSiteKey={siteKey} />;
}
