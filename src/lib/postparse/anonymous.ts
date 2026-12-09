import { createHash } from "node:crypto";
import { ApiHttpError } from "@/lib/api";
import { db } from "@/lib/db";

export function anonymousIpHash(ip: string) {
  return createHash("sha256").update(ip).digest("hex");
}

export function anonymousPeriod(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export async function consumeAnonymousQuota(ipHash: string) {
  const period = anonymousPeriod();

  const usage = await db.anonymousUsage.upsert({
    where: { ipHash_period: { ipHash, period } },
    create: { ipHash, period, count: 1 },
    update: { count: { increment: 1 } },
  });

  if (usage.count > 1) {
    throw new ApiHttpError(
      "RATE_LIMITED",
      "You have used today's free analysis. Create a free account to get 3 free analyses every month.",
    );
  }

  return period;
}

export async function refundAnonymousQuota(ipHash: string, period: string) {
  await db.anonymousUsage.updateMany({
    where: { ipHash, period, count: { gt: 0 } },
    data: { count: { decrement: 1 } },
  });
}
