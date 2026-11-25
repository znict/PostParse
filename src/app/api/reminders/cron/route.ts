import { timingSafeEqual } from "node:crypto";
import {
  ApiHttpError,
  apiSuccess,
  createRequestId,
  getAppOrigin,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import { reminderEmail, sendEmail } from "@/lib/email";
import { captureServerError } from "@/lib/observability";
import { daysUntil, parseUsDate } from "@/lib/postparse/dates";
import { toAnalysisDto } from "@/lib/postparse/dto";

export const runtime = "nodejs";

const REMINDER_DAYS = new Set([7, 3, 1]);

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    throw new ApiHttpError(
      "UNAUTHENTICATED",
      "The reminder job is not configured.",
      503,
    );
  }

  const header = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const left = Buffer.from(header);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    throw new ApiHttpError("UNAUTHENTICATED", "Unauthorized.", 401);
  }
}

function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    authorized(request);

    const appUrl = getAppOrigin(request);
    const cutoff = new Date(Date.now() - 200 * 86_400_000);
    const rows = await db.analysis.findMany({
      where: { createdAt: { gte: cutoff } },
      include: {
        user: { select: { email: true, name: true } },
        document: { select: { type: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 500,
    });

    let sent = 0;
    let failed = 0;
    let skipped = 0;

    for (const row of rows) {
      let analysis;
      try {
        analysis = toAnalysisDto(row);
      } catch {
        skipped += 1;
        continue;
      }

      for (const deadline of analysis.deadlines) {
        const parsed = parseUsDate(deadline.date);
        if (!parsed) continue;

        const daysLeft = daysUntil(parsed);
        if (!REMINDER_DAYS.has(daysLeft) || !deadline.date) continue;

        let reminderId: string;
        try {
          const reminder = await db.reminder.create({
            data: {
              userId: row.userId,
              analysisId: row.id,
              deadlineLabel: deadline.label,
              deadlineDate: deadline.date,
              daysBefore: daysLeft,
            },
          });
          reminderId = reminder.id;
        } catch (error) {
          if (isUniqueViolation(error)) {
            skipped += 1;
            continue;
          }
          throw error;
        }

        const mail = reminderEmail({
          name: row.user.name,
          title: analysis.summary.title,
          date: deadline.date,
          daysLeft,
          analysisId: row.id,
          appUrl,
        });

        try {
          await sendEmail({
            to: row.user.email,
            subject: mail.subject,
            text: mail.text,
          });
          sent += 1;
        } catch (error) {
          failed += 1;
          await db.reminder
            .delete({ where: { id: reminderId } })
            .catch(() => undefined);
          captureServerError(error, {
            requestId,
            route: "reminders:send",
          });
        }
      }
    }

    return apiSuccess(
      { scanned: rows.length, sent, failed, skipped },
      requestId,
    );
  } catch (error) {
    return handleApiError(
      error,
      requestId,
      "reminders",
      "ANALYSIS_FAILED",
      "The reminder job could not run.",
    );
  }
}
