import {
  ApiHttpError,
  apiError,
  apiSuccess,
  createRequestId,
  getAppOrigin,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { StripeConfigError, getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId("Sign in to manage billing.");

    const subscription = await db.subscription.findUnique({
      where: { userId },
      select: { stripeCustomerId: true },
    });

    if (!subscription?.stripeCustomerId) {
      throw new ApiHttpError(
        "STRIPE_ERROR",
        "No billing account was found. Start a Pro subscription first.",
        409,
      );
    }

    const stripe = getStripe();
    const portal = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${getAppOrigin(request)}/app`,
    });

    return apiSuccess({ url: portal.url }, requestId);
  } catch (error) {
    if (error instanceof StripeConfigError) {
      return apiError("STRIPE_ERROR", error.message, requestId, 503);
    }
    return handleApiError(
      error,
      requestId,
      "stripe-portal",
      "STRIPE_ERROR",
      "We could not open the billing portal. Please try again.",
    );
  }
}
