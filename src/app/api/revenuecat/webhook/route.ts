import { timingSafeEqual } from "node:crypto";
import { z } from "zod";

import {
  ApiHttpError,
  apiError,
  apiSuccess,
  createRequestId,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import {
  RevenueCatConfigError,
  revenueCatEntitlementId,
  revenueCatWebhookSecret,
} from "@/lib/revenuecat";

export const runtime = "nodejs";

const eventSchema = z.object({
  event: z
    .object({
      id: z.string().optional(),
      type: z.string(),
      app_user_id: z.string().min(1).optional(),
      entitlement_ids: z.array(z.string()).nullish(),
      expiration_at_ms: z.number().int().nullable().optional(),
    })
    .passthrough(),
});

function authorized(header: string | null, secret: string) {
  if (!header) return false;
  const expected = `Bearer ${secret}`;
  const provided = Buffer.from(header);
  const wanted = Buffer.from(expected);
  return provided.length === wanted.length && timingSafeEqual(provided, wanted);
}

function isInactiveEvent(type: string, expirationAtMs: number | null) {
  if (type === "EXPIRATION" || type === "SUBSCRIPTION_PAUSED") return true;
  if (expirationAtMs === null) return false;
  return expirationAtMs <= Date.now();
}

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    const secret = revenueCatWebhookSecret();
    if (!authorized(request.headers.get("authorization"), secret)) {
      throw new ApiHttpError(
        "UNAUTHENTICATED",
        "The RevenueCat webhook could not be verified.",
        401,
      );
    }

    const parsed = eventSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!parsed.success) {
      throw new ApiHttpError(
        "ANALYSIS_FAILED",
        "The RevenueCat event is malformed.",
        400,
      );
    }

    const event = parsed.data.event;
    const entitlementIds = event.entitlement_ids ?? [];
    if (!entitlementIds.includes(revenueCatEntitlementId())) {
      return apiSuccess({ received: true, ignored: "entitlement" }, requestId);
    }
    if (!event.app_user_id || event.type === "TEST") {
      return apiSuccess({ received: true, ignored: "user" }, requestId);
    }

    const user = await db.user.findUnique({
      where: { id: event.app_user_id },
      select: { id: true },
    });
    if (!user) {
      return apiSuccess({ received: true, ignored: "unknown-user" }, requestId);
    }

    const active = !isInactiveEvent(event.type, event.expiration_at_ms ?? null);
    const periodEnd =
      typeof event.expiration_at_ms === "number"
        ? new Date(event.expiration_at_ms)
        : null;

    const existing = await db.subscription.findUnique({
      where: { userId: user.id },
      select: { status: true, plan: true },
    });
    const stripeActive =
      existing?.status === "active" ||
      existing?.status === "trialing" ||
      existing?.status === "past_due";
    const nextPlan = active || stripeActive ? "pro" : "free";

    await db.subscription.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        revenueCatAppUserId: event.app_user_id,
        revenueCatActive: active,
        revenueCatPeriodEnd: periodEnd,
        plan: nextPlan,
      },
      update: {
        revenueCatAppUserId: event.app_user_id,
        revenueCatActive: active,
        revenueCatPeriodEnd: periodEnd,
        plan: nextPlan,
      },
    });

    return apiSuccess({ received: true, active }, requestId);
  } catch (error) {
    if (error instanceof RevenueCatConfigError) {
      return apiError("ANALYSIS_FAILED", error.message, requestId, 503);
    }
    return handleApiError(
      error,
      requestId,
      "revenuecat-webhook",
      "ANALYSIS_FAILED",
      "The entitlement update could not be processed.",
    );
  }
}
