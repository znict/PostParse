import { SignJWT, jwtVerify } from "jose";

const MOBILE_TOKEN_ISSUER = "postparse";
const MOBILE_TOKEN_AUDIENCE = "postparse-mobile";
const MOBILE_TOKEN_USE = "mobile";
const MOBILE_TOKEN_TTL_SECONDS = 12 * 60 * 60;

export type MobileTokenClaims = {
  userId: string;
  email: string;
  name: string | null;
  expiresAt: string;
};

function secret() {
  const value = process.env.AUTH_SECRET?.trim();
  return value ? new TextEncoder().encode(value) : null;
}

export function isMobileTokenConfigured() {
  return secret() !== null;
}

export async function createMobileToken(user: {
  id: string;
  email: string;
  name: string | null;
}) {
  const key = secret();
  if (!key) {
    throw new Error("AUTH_SECRET is not configured.");
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + MOBILE_TOKEN_TTL_SECONDS;
  const token = await new SignJWT({
    email: user.email,
    name: user.name,
    token_use: MOBILE_TOKEN_USE,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(user.id)
    .setIssuer(MOBILE_TOKEN_ISSUER)
    .setAudience(MOBILE_TOKEN_AUDIENCE)
    .setIssuedAt(issuedAt)
    .setExpirationTime(expiresAt)
    .sign(key);

  return {
    token,
    expiresAt: new Date(expiresAt * 1000).toISOString(),
  };
}

export async function verifyMobileToken(
  token: string,
): Promise<MobileTokenClaims | null> {
  const key = secret();
  if (!key || token.length > 4_096) return null;

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer: MOBILE_TOKEN_ISSUER,
      audience: MOBILE_TOKEN_AUDIENCE,
      clockTolerance: 30,
    });

    if (
      payload.token_use !== MOBILE_TOKEN_USE ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      // Sign-in-created users have no name, so the claim may be null.
      (payload.name !== undefined &&
        payload.name !== null &&
        typeof payload.name !== "string") ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }

    return {
      userId: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : null,
      expiresAt: new Date(payload.exp * 1000).toISOString(),
    };
  } catch {
    return null;
  }
}
