import { apiSuccess, createRequestId, handleApiError } from "@/lib/api";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { toAnalysisDto } from "@/lib/postparse/dto";

export const runtime = "nodejs";

function positiveInt(value: string | null, fallback: number, max: number) {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

export async function GET(request: Request) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId(
      "Sign in to see your history.",
      request,
    );

    const url = new URL(request.url);
    const page = positiveInt(url.searchParams.get("page"), 1, 10_000);
    const limit = positiveInt(url.searchParams.get("limit"), 10, 50);

    const [rows, total] = await Promise.all([
      db.analysis.findMany({
        where: { userId },
        include: { document: { select: { type: true, receivedAt: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.analysis.count({ where: { userId } }),
    ]);

    return apiSuccess(
      {
        items: rows.map(toAnalysisDto),
        page,
        limit,
        total,
      },
      requestId,
    );
  } catch (error) {
    return handleApiError(
      error,
      requestId,
      "history",
      "ANALYSIS_FAILED",
      "We could not load your history. Please try again.",
    );
  }
}
