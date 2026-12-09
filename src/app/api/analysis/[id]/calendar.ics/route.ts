import { z } from "zod";
import { apiError, createRequestId, handleApiError } from "@/lib/api";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { buildDeadlineCalendar } from "@/lib/postparse/ics";

export const runtime = "nodejs";

const deadlinesSchema = z.array(
  z.object({
    label: z.string(),
    date: z.string().nullable(),
    derivation: z.string().nullable().optional(),
  }),
);

// Downloads the analysis deadlines as an .ics calendar: all-day events with
// reminders at 7 days and 1 day before, and the computed-estimate caveat in
// every event description.
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId(
      "Sign in to export your deadlines.",
      request,
    );

    const { id } = await context.params;
    const row = await db.analysis.findFirst({
      where: { id, userId },
      select: { id: true, deadlines: true },
    });

    if (!row) {
      return apiError(
        "ANALYSIS_FAILED",
        "We couldn't find that analysis.",
        requestId,
        404,
      );
    }

    const parsed = deadlinesSchema.safeParse(row.deadlines);
    if (!parsed.success) {
      return apiError(
        "ANALYSIS_FAILED",
        "This analysis has no deadlines to export.",
        requestId,
        422,
      );
    }

    const calendar = buildDeadlineCalendar({
      analysisId: row.id,
      deadlines: parsed.data.map((deadline) => ({
        label: deadline.label,
        date: deadline.date,
        derivation: deadline.derivation ?? null,
      })),
    });
    if (!calendar) {
      return apiError(
        "ANALYSIS_FAILED",
        "This analysis has no dated deadlines to export.",
        requestId,
        404,
      );
    }

    return new Response(calendar, {
      status: 200,
      headers: {
        "cache-control": "no-store",
        "content-type": "text/calendar; charset=utf-8",
        "content-disposition": 'attachment; filename="postparse-deadlines.ics"',
        "x-request-id": requestId,
      },
    });
  } catch (error) {
    return handleApiError(
      error,
      requestId,
      "analysis-calendar",
      "ANALYSIS_FAILED",
      "We could not build that calendar. Please try again.",
    );
  }
}
