import { apiSuccess, createRequestId, handleApiError } from "@/lib/api";
import { getUsageSummary } from "@/lib/postparse/quota";
import { requireUserId } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId(
      "Sign in to see your usage.",
      request,
    );
    return apiSuccess(await getUsageSummary(userId), requestId);
  } catch (error) {
    return handleApiError(
      error,
      requestId,
      "usage",
      "ANALYSIS_FAILED",
      "We could not load your usage. Please try again.",
    );
  }
}
