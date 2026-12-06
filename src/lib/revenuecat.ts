export class RevenueCatConfigError extends Error {
  constructor(message = "RevenueCat is not configured.") {
    super(message);
    this.name = "RevenueCatConfigError";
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
