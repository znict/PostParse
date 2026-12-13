import { redactLogText } from "@/lib/log-redact";

// Errors surface in server logs only (AGENTS.md §9); there is no external
// error-tracking service.
export function captureServerError(
  error: unknown,
  { requestId, route }: { requestId: string; route: string },
) {
  const captured = error instanceof Error ? error : new Error("Non-error thrown");
  // journald is the only error sink (AGENTS.md §9); this is the one place the
  // server writes errors, so the no-console rule is justified here.
  // eslint-disable-next-line no-console
  console.error(
    JSON.stringify({
      level: "error",
      requestId,
      route,
      message: redactLogText(captured.message),
      stack: captured.stack ? redactLogText(captured.stack) : undefined,
    }),
  );
}
