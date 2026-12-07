import type { AnalysisDeadline } from "@/lib/postparse/contracts";
import {
  daysUntil,
  deadlineDerivation,
  formatUsDate,
  parseUsDate,
} from "@/lib/postparse/dates";

export type RawDeadline = {
  label: string;
  date: string | null;
  noticeDate: string | null;
  referenceDays: number | null;
  source: string;
};

const DAY_MS = 86_400_000;
const MAX_DAYS_IN_PAST = 730;
const MAX_DAYS_AHEAD = 1095;

// A date the model reads wrongly (a misread year, a digit swap) is worse than
// no date: it can hide a real deadline or invent a false one. Reject dates that
// cannot belong to a bill or notice and tell the user to check the original.
function implausibility(
  date: Date,
  notice: Date | null,
  now: Date,
): string | null {
  if (notice && date.getTime() < notice.getTime()) {
    return "earlier than the notice date";
  }

  const daysLeft = daysUntil(date, now);
  if (daysLeft < -MAX_DAYS_IN_PAST) return "more than two years in the past";
  if (daysLeft > MAX_DAYS_AHEAD) return "more than three years away";
  return null;
}

export function buildDeadline(raw: RawDeadline, now: Date): AnalysisDeadline {
  const noticeParsed = parseUsDate(raw.noticeDate);
  const noticeDate = noticeParsed ? raw.noticeDate : null;

  const printed = parseUsDate(raw.date) ? raw.date : null;
  const computed =
    noticeParsed && raw.referenceDays
      ? new Date(noticeParsed.getTime() + raw.referenceDays * DAY_MS)
      : null;

  // A printed date always wins. The notice date plus the stated number of days
  // is only a fallback when the document prints no explicit due date.
  const usedComputed = !printed && computed !== null;
  let date = printed ?? (computed ? formatUsDate(computed) : null);
  let parsed = parseUsDate(date);

  const notes: string[] = [];
  if (
    printed &&
    computed &&
    parsed &&
    parsed.getTime() !== computed.getTime()
  ) {
    notes.push(
      `The printed date differs from the notice date plus ${raw.referenceDays} days (${formatUsDate(computed)}). Check which one your letter means.`,
    );
  }

  const problem = parsed ? implausibility(parsed, noticeParsed, now) : null;
  if (problem) {
    date = null;
    parsed = null;
  }

  const daysLeft = parsed ? daysUntil(parsed, now) : null;

  let derivation = deadlineDerivation({
    date,
    noticeDate: usedComputed ? noticeDate : null,
    referenceDays: usedComputed ? raw.referenceDays : null,
    daysLeft,
    now,
  });

  if (problem) {
    derivation = `We could not confirm this date. The date we read is ${problem}, so it may be a misread. Check your original letter.`;
  } else if (derivation && notes.length > 0) {
    derivation = `${derivation} ${notes.join(" ")}`;
  }

  return {
    label: raw.label,
    date,
    daysLeft,
    source: raw.source,
    derivation,
  };
}
