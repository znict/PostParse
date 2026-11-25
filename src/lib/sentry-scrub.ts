type ScrubbableEvent = {
  user?: unknown;
  request?: unknown;
  extra?: unknown;
  contexts?: Record<string, unknown>;
  breadcrumbs?: unknown[];
  message?: string;
  exception?: {
    values?: { value?: string }[];
  };
};

const POSTGRES_URL = /postgres(?:ql)?:\/\/[^\s"'<>`]+/gi;
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

function redact(value: string | undefined) {
  if (!value) return value;
  return value.replace(POSTGRES_URL, "[redacted]").replace(EMAIL, "[redacted]");
}

export function scrubSentryEvent<T extends ScrubbableEvent>(event: T): T {
  event.user = undefined;
  event.request = undefined;
  event.extra = undefined;
  event.breadcrumbs = [];

  if (event.contexts) {
    delete event.contexts.response;
    delete event.contexts.cloud_resource;
  }

  if (event.message) event.message = redact(event.message);
  for (const exception of event.exception?.values ?? []) {
    exception.value = redact(exception.value);
  }

  return event;
}
