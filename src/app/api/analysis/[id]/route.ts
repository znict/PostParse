import {
  apiError,
  apiSuccess,
  createRequestId,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { toAnalysisDto } from "@/lib/postparse/dto";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId(
      "Sign in to view this analysis.",
      request,
    );

    const { id } = await context.params;
    const row = await db.analysis.findFirst({
      where: { id, userId },
      include: { document: { select: { type: true, receivedAt: true } } },
    });

    if (!row) {
      return apiError(
        "ANALYSIS_FAILED",
        "We couldn't find that analysis.",
        requestId,
        404,
      );
    }

    return apiSuccess(toAnalysisDto(row), requestId);
  } catch (error) {
    return handleApiError(
      error,
      requestId,
      "analysis",
      "ANALYSIS_FAILED",
      "We could not load this analysis. Please try again.",
    );
  }
}
