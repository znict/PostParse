import * as Sentry from "@sentry/nextjs";

export function captureServerError(
  error: unknown,
  { requestId, route }: { requestId: string; route: string },
) {
  const captured = error instanceof Error ? error : new Error("Non-error thrown");
  Sentry.withScope((scope) => {
    scope.setTag("request_id", requestId);
    scope.setTag("route", route);
    scope.setLevel("error");
    Sentry.captureException(captured);
  });
}
