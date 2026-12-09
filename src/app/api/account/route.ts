import { z } from "zod";
import {
  ApiHttpError,
  apiError,
  apiSuccess,
  createRequestId,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import { enforceRateLimit } from "@/lib/rate-limit";
import { requireUserId } from "@/lib/session";
import { getStripe } from "@/lib/stripe";
import {
  RevenueCatConfigError,
  RevenueCatRequestError,
  deleteRevenueCatSubscriber,
} from "@/lib/revenuecat";
import {
  StorageNotConfiguredError,
  purgeUserFiles,
} from "@/lib/postparse/storage";

export const runtime = "nodejs";

const bodySchema = z.object({ confirm: z.literal("DELETE") });

const LIVE_STRIPE_STATUSES = new Set(["active", "trialing", "past_due"]);

// Permanently deletes the signed-in user: any Stripe subscription, the
// RevenueCat subscriber record, every original file on disk, and all database
// rows. Store (Apple/Google) subscriptions are NOT canceled here — only the
// store can do that — and the UI says so before confirming.
export async function DELETE(request: Request) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId(
      "Sign in to delete your account.",
      request,
    );
    await enforceRateLimit(request, "account-delete", 5, userId);

    const body = bodySchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      throw new ApiHttpError(
        "ANALYSIS_FAILED",
        'Send {"confirm":"DELETE"} to delete your account.',
        400,
      );
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        email: true,
        subscription: {
          select: {
            status: true,
            stripeSubscriptionId: true,
            revenueCatAppUserId: true,
          },
        },
      },
    });
    if (!user) {
      throw new ApiHttpError("UNAUTHENTICATED", "Sign in to continue.");
    }

    const subscription = user.subscription;

    // Cancel billing before anything is deleted so an account is never removed
    // while a card is still being charged.
    if (
      subscription?.stripeSubscriptionId &&
      LIVE_STRIPE_STATUSES.has(subscription.status)
    ) {
      try {
        await getStripe().subscriptions.cancel(
          subscription.stripeSubscriptionId,
        );
      } catch {
        throw new ApiHttpError(
          "STRIPE_ERROR",
          "We could not cancel your subscription, so your account was not deleted. Try again, or cancel from the billing portal first.",
        );
      }
    }

    if (subscription?.revenueCatAppUserId) {
      try {
        await deleteRevenueCatSubscriber(subscription.revenueCatAppUserId);
      } catch (error) {
        if (error instanceof RevenueCatConfigError) {
          throw new ApiHttpError(
            "ANALYSIS_FAILED",
            "We could not delete your RevenueCat record, so your account was not deleted. Try again later.",
            503,
          );
        }
        if (error instanceof RevenueCatRequestError) {
          throw new ApiHttpError(
            "ANALYSIS_FAILED",
            "RevenueCat did not confirm the deletion, so your account was not deleted. Try again later.",
            502,
          );
        }
        throw error;
      }
    }

    await purgeUserFiles(userId);

    // Cascading deletes remove documents, analyses, reminders, usage, and the
    // subscription row. Sign-in tokens are keyed by email, so remove them too.
    await db.$transaction([
      db.mobileAuthTokens.deleteMany({
        where: { email: { equals: user.email, mode: "insensitive" } },
      }),
      db.verificationToken.deleteMany({
        where: { identifier: { equals: user.email, mode: "insensitive" } },
      }),
      db.user.delete({ where: { id: userId } }),
    ]);

    return apiSuccess({ deleted: true }, requestId);
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return apiError(
        "ANALYSIS_FAILED",
        "Document storage is not configured, so nothing was deleted.",
        requestId,
        503,
      );
    }
    return handleApiError(
      error,
      requestId,
      "account-delete",
      "ANALYSIS_FAILED",
      "We could not delete your account. Please try again.",
    );
  }
}
