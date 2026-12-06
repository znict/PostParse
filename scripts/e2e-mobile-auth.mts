import "dotenv/config";
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const TEST_EMAIL = "postparse-e2e@example.com";
const outDir = join(tmpdir(), "postparse-e2e");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });

const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const newToken = () => randomBytes(32).toString("base64url");

const cmd = process.argv[2];

if (cmd === "seed") {
  const now = Date.now();
  const tokens = {
    t1: newToken(),
    t2: newToken(),
    t3: newToken(),
  };
  mkdirSync(outDir, { recursive: true });
  await db.mobileAuthTokens.createMany({
    data: Object.entries(tokens).map(([name, token]) => ({
      email: TEST_EMAIL,
      tokenHash: sha256(token),
      expiresAt: new Date(
        name === "t3" ? now - 60 * 1000 : now + 10 * 60 * 1000,
      ),
    })),
  });
  for (const [name, token] of Object.entries(tokens)) {
    writeFileSync(join(outDir, `${name}.txt`), token);
  }
  console.log(`seeded 3 tokens to ${outDir}`);
} else if (cmd === "cleanup") {
  await db.user.deleteMany({ where: { email: TEST_EMAIL } });
  await db.mobileAuthTokens.deleteMany({ where: { email: TEST_EMAIL } });
  await db.rateLimit.deleteMany({
    where: { key: { startsWith: "mobile-email-link" } },
  });
  await db.rateLimit.deleteMany({
    where: { key: { startsWith: "mobile-verify" } },
  });
  console.log("cleaned e2e rows");
} else {
  console.log("usage: tsx scripts/e2e-mobile-auth.mts seed|cleanup");
}

await db.$disconnect();
