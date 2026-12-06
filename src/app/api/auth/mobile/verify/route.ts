import { createHash } from "node:crypto";
import { z } from "zod";
import {
  ApiHttpError,
  apiError,
  apiSuccess,
  createRequestId,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import { MobileAuthConfigError } from "@/lib/mobile-google";
import { isMobileTokenConfigured, createMobileToken } from "@/lib/mobile-token";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const requestSchema = z.object({
  token: z
    .string()
    .min(32)
    .max(128)
    .regex(/^[A-Za-z0-9_-]+$/),
});

const invalidToken = () =>
  new ApiHttpError(
    "INVALID_TOKEN",
    "This sign-in link has expired or was already used. Send a new one from the app.",
    400,
  );

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    await enforceRateLimit(request, "mobile-verify", 20);

    if (!isMobileTokenConfigured()) {
      throw new MobileAuthConfigError();
    }

    const body = requestSchema.safeParse(
      (await request.json().catch(() => null)) as unknown,
    );
    if (!body.success) throw invalidToken();

    const tokenHash = createHash("sha256")
      .update(body.data.token)
      .digest("hex");
    const now = new Date();

    // Neon cold starts can exceed Prisma's default 2s transaction maxWait.
    const user = await db.$transaction(
      async (tx) => {
        const claimed = await tx.mobileAuthTokens.updateMany({
          where: { tokenHash, usedAt: null, expiresAt: { gt: now } },
          data: { usedAt: now },
        });
        if (claimed.count !== 1) throw invalidToken();

        const row = await tx.mobileAuthTokens.findUnique({
          where: { tokenHash },
        });
        if (!row) throw invalidToken();

        const upserted = await tx.user.upsert({
          where: { email: row.email },
          create: { email: row.email, emailVerified: now },
          update: {},
        });
        await tx.subscription.upsert({
          where: { userId: upserted.id },
          create: { userId: upserted.id },
          update: {},
        });
        return upserted;
      },
      { maxWait: 20_000, timeout: 30_000 },
    );

    const issued = await createMobileToken(user);

    return apiSuccess(
      {
        token: issued.token,
        tokenType: "Bearer",
        expiresAt: issued.expiresAt,
        user: { id: user.id, email: user.email, name: user.name },
      },
      requestId,
    );
  } catch (error) {
    if (error instanceof MobileAuthConfigError) {
      return apiError(
        "UNAUTHENTICATED",
        "Mobile sign-in is not configured.",
        requestId,
        503,
      );
    }
    return handleApiError(
      error,
      requestId,
      "mobile-auth-verify",
      "UNAUTHENTICATED",
      "We could not sign you in. Please try again.",
    );
  }
}
