import "dotenv/config";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { createMobileToken } from "../src/lib/mobile-token";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });

const token = readFileSync(join(tmpdir(), "postparse-e2e", "t2.txt"), "utf8").trim();
const tokenHash = createHash("sha256").update(token).digest("hex");
const now = new Date();

try {
  const user = await db.$transaction(
    async (tx) => {
      const claimed = await tx.mobileAuthTokens.updateMany({
        where: { tokenHash, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      console.log("claimed count:", claimed.count);
      if (claimed.count !== 1) throw new Error("claim failed");
      const row = await tx.mobileAuthTokens.findUnique({ where: { tokenHash } });
      console.log("row email:", row?.email);
      const upserted = await tx.user.upsert({
        where: { email: row!.email },
        create: { email: row!.email, emailVerified: now },
        update: {},
      });
      console.log("user id:", upserted.id);
      await tx.subscription.upsert({
        where: { userId: upserted.id },
        create: { userId: upserted.id },
        update: {},
      });
      return upserted;
    },
    { maxWait: 20_000, timeout: 30_000 },
  );
  const issued = await createMobileToken(user);
  console.log("jwt issued, length:", issued.token.length);
} catch (error) {
  console.error("REPRO ERROR:", error);
} finally {
  await db.$disconnect();
}
