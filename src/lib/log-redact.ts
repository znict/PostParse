const POSTGRES_URL = /postgres(?:ql)?:\/\/[^\s"'<>`]+/gi;
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

export function redactLogText(value: string) {
  return value.replace(POSTGRES_URL, "[redacted]").replace(EMAIL, "[redacted]");
}
