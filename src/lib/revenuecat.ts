export class RevenueCatConfigError extends Error {
  constructor(message = "RevenueCat is not configured.") {
    super(message);
    this.name = "RevenueCatConfigError";
  }
}

export class RevenueCatRequestError extends Error {
  constructor(message = "RevenueCat did not complete the request.") {
    super(message);
    this.name = "RevenueCatRequestError";
  }
}

export function revenueCatWebhookSecret() {
  const secret = process.env.REVENUECAT_WEBHOOK_SECRET?.trim();
  if (!secret) throw new RevenueCatConfigError();
  return secret;
}

export function revenueCatEntitlementId() {
  return process.env.REVENUECAT_ENTITLEMENT_ID?.trim() || "pro";
}

function revenueCatBaseUrl() {
  return (
    process.env.REVENUECAT_BASE_URL?.trim() || "https://api.revenuecat.com"
  ).replace(/\/$/, "");
}

// Deletes the subscriber record (Apple guideline 5.1.1(v) data deletion). This
// does not cancel an App Store or Google Play subscription — only the store can
// do that — so the UI tells the user before they confirm.
export async function deleteRevenueCatSubscriber(appUserId: string) {
  const secret = process.env.REVENUECAT_SECRET_KEY?.trim();
  if (!secret) {
    throw new RevenueCatConfigError(
      "RevenueCat is not configured, so the subscriber record cannot be deleted.",
    );
  }

  let response: Response;
  try {
    response = await fetch(
      `${revenueCatBaseUrl()}/v1/subscribers/${encodeURIComponent(appUserId)}`,
      {
        method: "DELETE",
        headers: { authorization: `Bearer ${secret}` },
        signal: AbortSignal.timeout(15_000),
      },
    );
  } catch {
    throw new RevenueCatRequestError(
      "We could not reach RevenueCat to delete your subscriber record.",
    );
  }

  // 404 means the record is already gone, which is the desired end state.
  if (!response.ok && response.status !== 404) {
    throw new RevenueCatRequestError();
  }
}
