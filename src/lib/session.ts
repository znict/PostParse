import { auth } from "@/lib/auth";
import { ApiHttpError } from "@/lib/api";

export async function getSessionUser() {
  const session = await auth();
  return session?.user ?? null;
}

export async function requireUserId(message = "Sign in to continue.") {
  const user = await getSessionUser();
  if (!user?.id) throw new ApiHttpError("UNAUTHENTICATED", message);
  return user.id;
}
