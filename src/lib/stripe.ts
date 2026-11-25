import Stripe from "stripe";
import { db } from "@/lib/db";
import type { Plan } from "@/lib/postparse/contracts";

export class StripeConfigError extends Error {
  constructor(message = "Stripe is not configured.") {
    super(message);
    this.name = "StripeConfigError";
  }
}

let client: Stripe | undefined;

export function getStripe() {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new StripeConfigError();
  client = new Stripe(key, { appInfo: { name: "PostParse", version: "0.1.0" } });
  return client;
}

export function getProPriceId() {
  const price = process.env.STRIPE_PRICE_PRO_MONTHLY?.trim();
  if (!price) throw new StripeConfigError("The Pro price is not configured.");
  return price;
}

export function getWebhookSecret() {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) throw new StripeConfigError("The webhook secret is not configured.");
  return secret;
}

type LocalStatus = "active" | "trialing" | "past_due" | "canceled" | "none";

function mapStatus(status: Stripe.Subscription.Status): {
  status: LocalStatus;
  plan: Plan;
} {
  switch (status) {
    case "active":
      return { status: "active", plan: "pro" };
    case "trialing":
      return { status: "trialing", plan: "pro" };
    case "past_due":
      return { status: "past_due", plan: "pro" };
    case "canceled":
      return { status: "canceled", plan: "free" };
    case "unpaid":
      return { status: "past_due", plan: "free" };
    case "incomplete_expired":
      return { status: "canceled", plan: "free" };
    case "paused":
      return { status: "canceled", plan: "free" };
    default:
      return { status: "none", plan: "free" };
  }
}

export function customerIdFrom(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer | null,
) {
  if (!customer) return null;
  return typeof customer === "string" ? customer : customer.id;
}

function periodEndFrom(subscription: Stripe.Subscription) {
  const timestamp = subscription.items.data[0]?.current_period_end;
  return typeof timestamp === "number" ? new Date(timestamp * 1000) : null;
}

export async function syncSubscription(
  subscription: Stripe.Subscription,
  userIdOverride?: string | null,
) {
  const customerId = customerIdFrom(subscription.customer);
  const metadataUserId =
    typeof subscription.metadata?.userId === "string"
      ? subscription.metadata.userId
      : null;

  let userId = userIdOverride || metadataUserId;

  if (!userId && customerId) {
    const row = await db.subscription.findUnique({
      where: { stripeCustomerId: customerId },
      select: { userId: true },
    });
    userId = row?.userId ?? null;
  }

  if (!userId) {
    const row = await db.subscription.findUnique({
      where: { stripeSubscriptionId: subscription.id },
      select: { userId: true },
    });
    userId = row?.userId ?? null;
  }

  if (!userId) return null;

  const mapped = mapStatus(subscription.status);
  const currentPeriodEnd = periodEndFrom(subscription);

  const saved = await db.subscription.upsert({
    where: { userId },
    create: {
      userId,
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscription.id,
      status: mapped.status,
      plan: mapped.plan,
      currentPeriodEnd,
    },
    update: {
      ...(customerId ? { stripeCustomerId: customerId } : {}),
      stripeSubscriptionId: subscription.id,
      status: mapped.status,
      plan: mapped.plan,
      currentPeriodEnd,
    },
  });

  return { userId, plan: saved.plan, status: saved.status, currentPeriodEnd };
}

export async function markPaymentFailed(customerId: string) {
  const row = await db.subscription.findUnique({
    where: { stripeCustomerId: customerId },
    select: { userId: true },
  });
  if (!row) return null;

  return db.subscription.update({
    where: { userId: row.userId },
    data: { status: "past_due" },
  });
}
