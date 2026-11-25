import {
  ApiHttpError,
  apiError,
  apiSuccess,
  createRequestId,
  getAppOrigin,
  handleApiError,
} from "@/lib/api";
import { captureEvent } from "@/lib/analytics";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import {
  StripeConfigError,
  getProPriceId,
  getStripe,
} from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId("Sign in to upgrade.");

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        subscription: true,
      },
    });
    if (!user) {
      throw new ApiHttpError("UNAUTHENTICATED", "Sign in again to upgrade.");
    }
    if (user.subscription?.plan === "pro") {
      throw new ApiHttpError("STRIPE_ERROR", "You are already on Pro.", 409);
    }

    const stripe = getStripe();
    const price = getProPriceId();
    let customerId = user.subscription?.stripeCustomerId ?? null;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name ?? undefined,
        metadata: { userId: user.id },
      });
      customerId = customer.id;
      await db.subscription.upsert({
        where: { userId: user.id },
        create: { userId: user.id, stripeCustomerId: customerId },
        update: { stripeCustomerId: customerId },
      });
    }

    const origin = getAppOrigin(request);
    const checkout = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price, quantity: 1 }],
      allow_promotion_codes: false,
      client_reference_id: user.id,
      metadata: { userId: user.id },
      subscription_data: { metadata: { userId: user.id } },
      success_url: `${origin}/app?checkout=success`,
      cancel_url: `${origin}/pricing?checkout=canceled`,
    });

    if (!checkout.url) {
      throw new ApiHttpError(
        "STRIPE_ERROR",
        "Checkout could not be started. Please try again.",
      );
    }

    await captureEvent(user.id, "upgrade_clicked", { plan: "pro" });
    return apiSuccess({ url: checkout.url }, requestId);
  } catch (error) {
    if (error instanceof StripeConfigError) {
      return apiError("STRIPE_ERROR", error.message, requestId, 503);
    }
    return handleApiError(
      error,
      requestId,
      "stripe-checkout",
      "STRIPE_ERROR",
      "We could not start checkout. Please try again.",
    );
  }
}
