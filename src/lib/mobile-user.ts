import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";

type GoogleProfile = {
  subject: string;
  email: string;
  name: string | null;
};

function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export async function resolveMobileUser(profile: GoogleProfile) {
  const linked = await db.account.findUnique({
    where: {
      provider_providerAccountId: {
        provider: "google",
        providerAccountId: profile.subject,
      },
    },
    include: { user: true },
  });
  if (linked) return linked.user;

  let user;
  try {
    user = await db.user.upsert({
      where: { email: profile.email },
      create: {
        email: profile.email,
        name: profile.name,
        emailVerified: new Date(),
      },
      update: {},
    });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    user = await db.user.findUnique({ where: { email: profile.email } });
    if (!user) throw error;
  }

  await db.subscription.upsert({
    where: { userId: user.id },
    create: { userId: user.id },
    update: {},
  });

  try {
    await db.account.create({
      data: {
        id: randomUUID(),
        userId: user.id,
        type: "oidc",
        provider: "google",
        providerAccountId: profile.subject,
      },
    });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    const raced = await db.account.findUnique({
      where: {
        provider_providerAccountId: {
          provider: "google",
          providerAccountId: profile.subject,
        },
      },
      include: { user: true },
    });
    if (raced) return raced.user;
    throw error;
  }

  return user;
}
