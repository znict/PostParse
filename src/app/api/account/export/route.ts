import {
  apiError,
  createRequestId,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import { enforceRateLimit } from "@/lib/rate-limit";
import { requireUserId } from "@/lib/session";
import { toAnalysisDto } from "@/lib/postparse/dto";

export const runtime = "nodejs";

function filename(now: Date) {
  const stamp = now.toISOString().slice(0, 10).replace(/-/g, "");
  return `postparse-export-${stamp}.json`;
}

// JSON export of the user's data. Backs the privacy-policy promise and the
// settings screen's "Download my data" button.
export async function GET(request: Request) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId(
      "Sign in to export your data.",
      request,
    );
    await enforceRateLimit(request, "account-export", 10, userId);

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        subscription: {
          select: {
            plan: true,
            status: true,
            currentPeriodEnd: true,
            revenueCatActive: true,
            revenueCatPeriodEnd: true,
          },
        },
        usage: { select: { period: true, count: true } },
        documents: {
          select: {
            id: true,
            type: true,
            mimeType: true,
            sizeBytes: true,
            receivedAt: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
        analyses: {
          include: { document: { select: { type: true, receivedAt: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!user) {
      return apiError(
        "UNAUTHENTICATED",
        "Sign in to export your data.",
        requestId,
        401,
      );
    }

    const exportedAt = new Date();
    const data = {
      exportedAt: exportedAt.toISOString(),
      account: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt.toISOString(),
      },
      subscription: user.subscription
        ? {
            plan: user.subscription.plan,
            status: user.subscription.status,
            currentPeriodEnd:
              user.subscription.currentPeriodEnd?.toISOString() ?? null,
            revenueCatActive: user.subscription.revenueCatActive,
            revenueCatPeriodEnd:
              user.subscription.revenueCatPeriodEnd?.toISOString() ?? null,
          }
        : null,
      usage: user.usage,
      documents: user.documents.map((document) => ({
        id: document.id,
        type: document.type,
        mimeType: document.mimeType,
        sizeBytes: document.sizeBytes,
        receivedAt: document.receivedAt?.toISOString() ?? null,
        createdAt: document.createdAt.toISOString(),
      })),
      analyses: user.analyses.map(toAnalysisDto),
    };

    return Response.json(
      { data },
      {
        status: 200,
        headers: {
          "cache-control": "no-store",
          "x-request-id": requestId,
          "content-disposition": `attachment; filename="${filename(exportedAt)}"`,
        },
      },
    );
  } catch (error) {
    return handleApiError(
      error,
      requestId,
      "account-export",
      "ANALYSIS_FAILED",
      "We could not export your data. Please try again.",
    );
  }
}
