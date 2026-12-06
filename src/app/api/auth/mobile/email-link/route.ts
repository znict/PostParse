import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import {
  ApiHttpError,
  apiSuccess,
  createRequestId,
  getAppOrigin,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import { mobileMagicLinkEmail, sendEmail } from "@/lib/email";
import { enforceRateLimit } from "@/lib/rate-limit";
import { captureServerError } from "@/lib/observability";

export const runtime = "nodejs";

const LINK_TTL_MINUTES = 10;
const EMAIL_RATE_LIMIT = 5;

const requestSchema = z.object({
  email: z.email().max(320),
});

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    await enforceRateLimit(request, "mobile-email-link-ip", EMAIL_RATE_LIMIT);

    const body = requestSchema.safeParse(
      (await request.json().catch(() => null)) as unknown,
    );
    if (!body.success) {
      throw new ApiHttpError(
        "UNAUTHENTICATED",
        "Enter a valid email address to get a sign-in link.",
        400,
      );
    }
    const email = body.data.email.trim().toLowerCase();

    await enforceRateLimit(
      request,
      "mobile-email-link-email",
      EMAIL_RATE_LIMIT,
      email,
    );

    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + LINK_TTL_MINUTES * 60 * 1000);

    await db.mobileAuthTokens.create({ data: { email, tokenHash, expiresAt } });

    const origin = getAppOrigin(request);
    const { subject, text } = mobileMagicLinkEmail({
      url: `${origin}/auth/mobile?token=${token}`,
      minutes: LINK_TTL_MINUTES,
    });

    try {
      await sendEmail({ to: email, subject, text });
    } catch (error) {
      captureServerError(error, { requestId, route: "mobile-email-link" });
      throw new ApiHttpError(
        "UNAUTHENTICATED",
        "Email delivery is temporarily unavailable. Please try again soon.",
        503,
      );
    }

    void db.mobileAuthTokens
      .deleteMany({
        where: {
          expiresAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      })
      .catch(() => undefined);

    return apiSuccess({ sent: true }, requestId);
  } catch (error) {
    return handleApiError(
      error,
      requestId,
      "mobile-email-link",
      "UNAUTHENTICATED",
      "We could not send a sign-in link right now. Please try again.",
    );
  }
}
