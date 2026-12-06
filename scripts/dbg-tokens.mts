import "dotenv/config";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });
const rows = await db.mobileAuthTokens.findMany({
  where: { email: "postparse-e2e@example.com" },
  select: { tokenHash: true, expiresAt: true, usedAt: true, createdAt: true },
});
console.log(JSON.stringify(rows.map((r) => ({ hash: r.tokenHash.slice(0, 8), used: r.usedAt, expires: r.expiresAt })), null, 1));
await db.$disconnect();
