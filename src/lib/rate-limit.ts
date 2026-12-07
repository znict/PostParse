import { db } from "@/lib/db";
import { ApiHttpError } from "@/lib/api";
import { clientIpFromHeaders } from "@/lib/client-ip";

export function rateLimitWindowSeconds() {
  return 60 * 60;
}

export async function enforceRateLimit(
  request: Request,
  bucketName: string,
  limit = 10,
  subject?: string,
) {
  const identity = subject ?? clientIpFromHeaders(request.headers);

  const windowMs = rateLimitWindowSeconds() * 1000;
  const now = Date.now();
  const bucket = Math.floor(now / windowMs);
  const resetAt = new Date((bucket + 1) * windowMs);
  const key = `${bucketName}:${identity}:${bucket}`;

  const row = await db.rateLimit.upsert({
    where: { key },
    create: { key, count: 1, resetAt },
    update: { count: { increment: 1 } },
  });

  if (row.count > limit) {
    throw new ApiHttpError(
      "RATE_LIMITED",
      "Too many requests. Please wait a few minutes and try again.",
    );
  }

  void db.rateLimit
    .deleteMany({
      where: { resetAt: { lt: new Date(now - 24 * 60 * 60 * 1000) } },
    })
    .catch(() => undefined);
}
