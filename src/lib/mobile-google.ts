import { OAuth2Client } from "google-auth-library";

export class MobileAuthConfigError extends Error {
  constructor(message = "Mobile sign-in is not configured.") {
    super(message);
    this.name = "MobileAuthConfigError";
  }
}

export class InvalidGoogleTokenError extends Error {
  constructor(message = "The Google credential is invalid or expired.") {
    super(message);
    this.name = "InvalidGoogleTokenError";
  }
}

let verifier: OAuth2Client | undefined;

export function googleAudiences() {
  const web =
    process.env.AUTH_GOOGLE_ID?.trim() ?? process.env.GOOGLE_CLIENT_ID?.trim();
  const android = process.env.GOOGLE_ANDROID_CLIENT_ID?.trim();
  const ios = process.env.GOOGLE_IOS_CLIENT_ID?.trim();

  if (!web || !android || !ios) {
    throw new MobileAuthConfigError(
      "Mobile sign-in needs the web, Android, and iOS Google client IDs.",
    );
  }

  return [web, android, ios];
}

export async function verifyGoogleIdToken(idToken: string) {
  const audience = googleAudiences();

  verifier ??= new OAuth2Client();
  let ticket;
  try {
    ticket = await verifier.verifyIdToken({ idToken, audience });
  } catch {
    throw new InvalidGoogleTokenError();
  }

  const payload = ticket.getPayload();
  if (
    !payload?.sub ||
    !payload.email ||
    payload.email_verified !== true
  ) {
    throw new InvalidGoogleTokenError(
      "Sign in with a Google account that has a verified email address.",
    );
  }

  return {
    subject: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name ?? null,
    picture: payload.picture ?? null,
  };
}
