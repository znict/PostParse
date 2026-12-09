import { ApiHttpError } from "@/lib/api";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export class TurnstileNotConfiguredError extends Error {
  constructor() {
    super("Turnstile is not configured.");
    this.name = "TurnstileNotConfiguredError";
  }
}

type VerifyResponse = { success?: boolean };

export async function verifyTurnstile(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) throw new TurnstileNotConfiguredError();

  if (!token.trim()) {
    throw new ApiHttpError(
      "ANALYSIS_FAILED",
      "Complete the quick verification, then try again.",
      400,
    );
  }

  const body = new URLSearchParams({ secret, response: token });
  if (ip && ip !== "unknown") body.set("remoteip", ip);

  let response: Response;
  try {
    response = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(5_000),
    });
  } catch {
    throw new ApiHttpError(
      "ANALYSIS_FAILED",
      "We could not verify this browser. Check your connection and try again.",
      503,
    );
  }

  const payload = response.ok
    ? ((await response.json().catch(() => null)) as VerifyResponse | null)
    : null;

  if (!payload?.success) {
    throw new ApiHttpError(
      "ANALYSIS_FAILED",
      "We could not verify this browser. Reload the page and try again.",
      400,
    );
  }
}
