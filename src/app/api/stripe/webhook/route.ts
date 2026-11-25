import type Stripe from "stripe";
import {
  ApiHttpError,
  apiError,
  apiSuccess,
  createRequestId,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import { receiptEmail, sendEmail } from "@/lib/email";
import { captureServerError } from "@/lib/observability";
import {
  StripeConfigError,
  customerIdFrom,
  getStripe,
  getWebhookSecret,
  markPaymentFailed,
  syncSubscription,
} from "@/lib/stripe";

export const runtime = "nodejs";

async function sendReceipt(userId: string, requestId: string) {
  const row = await db.subscription.findUnique({
    where: { userId },
    select: {
      plan: true,
      receiptSentAt: true,
      currentPeriodEnd: true,
      user: { select: { email: true } },
    },
  });

  if (!row || row.plan !== "pro" || row.receiptSentAt) return;

  const receipt = receiptEmail(row.currentPeriodEnd);
  try {
    await sendEmail({
      to: row.user.email,
      subject: receipt.subject,
      text: receipt.text,
    });
    await db.subscription.update({
      where: { userId },
      data: { receiptSentAt: new Date() },
    });
  } catch (error) {
    captureServerError(error, { requestId, route: "stripe:receipt" });
  }
}

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    const signature = request.headers.get("stripe-signature");
    if (!signature) {
      throw new ApiHttpError(
        "STRIPE_ERROR",
        "Missing Stripe signature.",
        400,
      );
    }

    const stripe = getStripe();
    const secret = getWebhookSecret();
    const body = await request.text();

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, secret);
    } catch {
      throw new ApiHttpError(
        "STRIPE_ERROR",
        "Invalid Stripe signature.",
        400,
      );
    }

    switch (event.type) {
      case "checkout.session.completed": {
        const checkout = event.data.object;
        if (checkout.mode !== "subscription") break;

        const subscriptionId =
          typeof checkout.subscription === "string"
            ? checkout.subscription
            : checkout.subscription?.id;
        if (!subscriptionId) break;

        const subscription =
          await stripe.subscriptions.retrieve(subscriptionId);
        const userId =
          checkout.metadata?.userId ??
          checkout.client_reference_id ??
          null;
        const synced = await syncSubscription(subscription, userId);

        if (synced?.plan === "pro") {
          await sendReceipt(synced.userId, requestId);
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        await syncSubscription(event.data.object);
        break;
      }

      case "invoice.payment_failed": {
        const customerId = customerIdFrom(event.data.object.customer);
        if (customerId) await markPaymentFailed(customerId);
        break;
      }
    }

    return apiSuccess({ received: true }, requestId);
  } catch (error) {
    if (error instanceof StripeConfigError) {
      return apiError("STRIPE_ERROR", error.message, requestId, 503);
    }
    return handleApiError(
      error,
      requestId,
      "stripe-webhook",
      "STRIPE_ERROR",
      "The Stripe webhook could not be processed.",
    );
  }
}
