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
import { anonymousPeriod } from "@/lib/postparse/anonymous";

export const runtime = "nodejs";

const REMINDER_DAYS = new Set([7, 3, 1]);
const PAGE_SIZE = 200;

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

    let scanned = 0;
    let sent = 0;
    let failed = 0;
    let skipped = 0;

    // Walk every analysis in the window page by page. A fixed `take` here would
    // silently stop sending reminders for older analyses once there are more
    // recent ones than the page size.
    let cursor: string | undefined;
    do {
      const rows = await db.analysis.findMany({
        where: { createdAt: { gte: cutoff } },
        include: {
          user: { select: { email: true, name: true } },
          document: { select: { type: true, receivedAt: true } },
        },
        orderBy: { id: "asc" },
        take: PAGE_SIZE,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      });

      cursor = rows.length === PAGE_SIZE ? rows[rows.length - 1].id : undefined;
      scanned += rows.length;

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
    } while (cursor);

    // Anonymous analyses are never persisted; only their daily IP counters
    // remain, and those are useless once the day has passed.
    const purgedAnonymous = await db.anonymousUsage.deleteMany({
      where: { period: { lt: anonymousPeriod() } },
    });

    return apiSuccess(
      {
        scanned,
        sent,
        failed,
        skipped,
        purgedAnonymous: purgedAnonymous.count,
      },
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
