import { auth } from "@/lib/auth";
import { ApiHttpError } from "@/lib/api";
import { db } from "@/lib/db";
import { verifyMobileToken } from "@/lib/mobile-token";

export async function getSessionUser() {
  const session = await auth();
  return session?.user ?? null;
}

function bearerToken(request: Request) {
  const match = /^Bearer\s+(.+)$/i.exec(
    request.headers.get("authorization") ?? "",
  );
  return match?.[1]?.trim() || null;
}

export async function getRequestUser(request?: Request) {
  const header = request?.headers.get("authorization");
  if (request && header) {
    const token = bearerToken(request);
    if (!token) return null;

    const claims = await verifyMobileToken(token);
    if (!claims) return null;

    return db.user.findUnique({
      where: { id: claims.userId },
      select: { id: true, email: true, name: true },
    });
  }

  // Web sessions are 30-day JWTs, so the cookie can outlive the account (for
  // example after the user deletes it). Confirm the user still exists.
  const sessionUser = await getSessionUser();
  if (!sessionUser?.id) return null;

  return db.user.findUnique({
    where: { id: sessionUser.id },
    select: { id: true, email: true, name: true },
  });
}

export async function requireUserId(
  message = "Sign in to continue.",
  request?: Request,
) {
  const user = await getRequestUser(request);
  if (!user?.id) throw new ApiHttpError("UNAUTHENTICATED", message);
  return user.id;
}
