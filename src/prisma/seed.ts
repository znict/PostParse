import "dotenv/config";
import { db } from "../lib/db";

async function main() {
  const user = await db.user.upsert({
    where: { email: "demo@postparse.example" },
    update: {},
    create: {
      email: "demo@postparse.example",
      name: "PostParse Demo",
    },
  });

  await db.subscription.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id, status: "none", plan: "free" },
  });
}

main()
  .catch(() => {
    process.stderr.write(
      "Database seed failed. Check your connection and schema.\n",
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
