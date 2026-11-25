import { PostHog } from "posthog-node";

type EventName = "signup" | "scan_completed" | "upgrade_clicked";
type EventProperties = Record<string, string | number | boolean | null>;

let client: PostHog | null | undefined;

function getClient() {
  if (client !== undefined) return client;

  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
  client = key && host ? new PostHog(key, { host, flushAt: 1, flushInterval: 0 }) : null;
  return client;
}

export async function captureEvent(
  distinctId: string,
  event: EventName,
  properties: EventProperties = {},
) {
  const posthog = getClient();
  if (!posthog) return;

  try {
    posthog.capture({ distinctId, event, properties });
    await posthog.flush();
  } catch {
    // Analytics must never fail a user request.
  }
}
