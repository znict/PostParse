import { db } from "@/lib/db";
import { ApiHttpError } from "@/lib/api";
import type { Plan } from "@/lib/postparse/contracts";

export const FREE_MONTHLY_LIMIT = 3;

export function currentPeriod(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function isProSubscription(subscription: {
  plan: string;
  revenueCatActive: boolean;
}) {
  return subscription.plan === "pro" || subscription.revenueCatActive;
}

export async function getPlan(userId: string): Promise<Plan> {
  const subscription = await db.subscription.findUnique({
    where: { userId },
    select: { plan: true, revenueCatActive: true },
  });
  return subscription && isProSubscription(subscription) ? "pro" : "free";
}

export async function consumeAnalysisQuota(userId: string) {
  const plan = await getPlan(userId);
  const period = currentPeriod();
  if (plan === "pro") return { plan, period };

  await db.$transaction(async (tx) => {
    const usage = await tx.usage.upsert({
      where: { userId_period: { userId, period } },
      create: { userId, period, count: 1 },
      update: { count: { increment: 1 } },
    });

    if (usage.count > FREE_MONTHLY_LIMIT) {
      throw new ApiHttpError(
        "QUOTA_EXCEEDED",
        "You have used all 3 free analyses this month. Upgrade to Pro for unlimited analyses.",
      );
    }
  });

  return { plan, period };
}

export async function refundAnalysisQuota(userId: string, period: string) {
  await db.usage.updateMany({
    where: { userId, period, count: { gt: 0 } },
    data: { count: { decrement: 1 } },
  });
}

export async function getUsageSummary(userId: string) {
  const period = currentPeriod();
  const [usage, subscription] = await Promise.all([
    db.usage.findUnique({ where: { userId_period: { userId, period } } }),
    db.subscription.findUnique({
      where: { userId },
      select: { plan: true, revenueCatActive: true },
    }),
  ]);

  const plan: Plan =
    subscription && isProSubscription(subscription) ? "pro" : "free";
  const count = usage?.count ?? 0;

  return {
    count,
    limit: FREE_MONTHLY_LIMIT,
    plan,
    period,
    quotaExceeded: plan === "free" && count >= FREE_MONTHLY_LIMIT,
    unlimited: plan === "pro",
  };
}
