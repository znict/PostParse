import { z } from "zod";
import {
  ApiHttpError,
  apiError,
  apiSuccess,
  createRequestId,
  handleApiError,
} from "@/lib/api";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  InvalidGoogleTokenError,
  MobileAuthConfigError,
  verifyGoogleIdToken,
} from "@/lib/mobile-google";
import { createMobileToken, isMobileTokenConfigured } from "@/lib/mobile-token";
import { resolveMobileUser } from "@/lib/mobile-user";
import { requireUserId } from "@/lib/session";

export const runtime = "nodejs";

const requestSchema = z.object({
  idToken: z.string().min(32).max(16_384),
});

export async function GET(request: Request) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId(
      "Sign in to restore your session.",
      request,
    );
    return apiSuccess({ valid: true, userId }, requestId);
  } catch (error) {
    return handleApiError(
      error,
      requestId,
      "mobile-auth-check",
      "UNAUTHENTICATED",
      "Sign in again to continue.",
    );
  }
}

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    await enforceRateLimit(request, "mobile-auth", 20);

    if (!isMobileTokenConfigured()) {
      throw new MobileAuthConfigError();
    }

    const body = requestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) {
      throw new ApiHttpError(
        "UNAUTHENTICATED",
        "Send a Google ID token to sign in.",
        400,
      );
    }

    let profile;
    try {
      profile = await verifyGoogleIdToken(body.data.idToken);
    } catch (error) {
      if (error instanceof MobileAuthConfigError) throw error;
      if (error instanceof InvalidGoogleTokenError) {
        throw new ApiHttpError("UNAUTHENTICATED", error.message);
      }
      throw error;
    }

    const user = await resolveMobileUser(profile);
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
      "mobile-auth",
      "UNAUTHENTICATED",
      "We could not sign you in. Please try again.",
    );
  }
}
