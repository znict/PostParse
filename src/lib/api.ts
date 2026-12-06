import type {
  ApiErrorCode,
  ApiErrorBody,
  ApiSuccessBody,
} from "@/lib/postparse/contracts";
import { captureServerError } from "@/lib/observability";

const STATUS: Record<ApiErrorCode, number> = {
  UNAUTHENTICATED: 401,
  INVALID_TOKEN: 400,
  QUOTA_EXCEEDED: 402,
  RATE_LIMITED: 429,
  FILE_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA: 415,
  ANALYSIS_FAILED: 422,
  STRIPE_ERROR: 502,
};

export class ApiHttpError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;

  constructor(code: ApiErrorCode, message: string, status = STATUS[code]) {
    super(message);
    this.name = "ApiHttpError";
    this.code = code;
    this.status = status;
  }
}

export function createRequestId() {
  return crypto.randomUUID();
}

function headers(requestId: string) {
  return {
    "cache-control": "no-store",
    "x-request-id": requestId,
  };
}

export function apiError(
  code: ApiErrorCode,
  message: string,
  requestId: string,
  status = STATUS[code],
) {
  const body: ApiErrorBody = { error: { code, message, requestId } };
  return Response.json(body, { status, headers: headers(requestId) });
}

export function apiSuccess<T>(data: T, requestId: string, status = 200) {
  const body: ApiSuccessBody<T> = { data };
  return Response.json(body, { status, headers: headers(requestId) });
}

export function handleApiError(
  error: unknown,
  requestId: string,
  route: string,
  fallbackCode: ApiErrorCode,
  fallbackMessage: string,
) {
  if (error instanceof ApiHttpError) {
    return apiError(error.code, error.message, requestId, error.status);
  }

  captureServerError(error, { requestId, route });
  return apiError(fallbackCode, fallbackMessage, requestId);
}

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  const real = request.headers.get("x-real-ip")?.trim();
  return first || real || "unknown";
}

export function getAppOrigin(request: Request) {
  const configured = process.env.APP_URL?.trim().replace(/\/$/, "");
  if (configured) return configured;
  return new URL(request.url).origin;
}
