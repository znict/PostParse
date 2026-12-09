import type {
  AnalysisDeadline,
  CodeReference,
  DocumentType,
} from "@/lib/postparse/contracts";
import {
  addUtcDays,
  daysUntil,
  deadlineDerivation,
  formatUsDate,
  parseUsDate,
} from "@/lib/postparse/dates";
import { medicalAppealWindow } from "@/lib/postparse/codes/medical";

export type DeadlineWindowBasis = "receipt_date" | "printed_notice_date";

export type RawDeadline = {
  label: string;
  date: string | null;
  noticeDate: string | null;
  referenceDays: number | null;
  source: string;
  windowBasis?: DeadlineWindowBasis | null;
  context?: string | null;
};

// The stored JSON keeps `raw` so an updated received date can be applied to an
// existing analysis without re-reading the document. The API response strips it.
export type StoredDeadline = AnalysisDeadline & { raw: RawDeadline };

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

function unconfirmed(raw: RawDeadline, problem: string): AnalysisDeadline {
  return {
    label: raw.label,
    date: null,
    daysLeft: null,
    source: raw.source,
    derivation: `We could not confirm this date. The date we read is ${problem}, so it may be a misread. Check your original letter.`,
    basis: null,
  };
}

function daysLeftSentence(daysLeft: number, now: Date) {
  return daysLeft >= 0
    ? `${daysLeft} days left as of ${formatUsDate(now)}.`
    : `${Math.abs(daysLeft)} days past the date as of ${formatUsDate(now)}.`;
}

// §5 rule 4: an appeal clock runs from the day the user received the document.
// With no received date we never show one confident date — only a labeled
// range — because a false "deadline passed" is the worst failure here.
function receiptBased(
  raw: RawDeadline,
  {
    noticeDate,
    noticeParsed,
    now,
    receivedAt,
  }: {
    noticeDate: string | null;
    noticeParsed: Date | null;
    now: Date;
    receivedAt: Date | null;
  },
): AnalysisDeadline {
  const days = raw.referenceDays ?? 0;

  if (receivedAt) {
    const date = addUtcDays(receivedAt, days);
    const problem = implausibility(date, null, now);
    if (problem) return unconfirmed(raw, problem);

    const daysLeft = daysUntil(date, now);
    const parts = [
      `Received ${formatUsDate(receivedAt)} + ${days} days.`,
      daysLeftSentence(daysLeft, now),
    ];
    if (noticeParsed && receivedAt.getTime() < noticeParsed.getTime()) {
      parts.push(
        `The received date you entered is earlier than the notice date (${noticeDate}). Check both dates.`,
      );
    }
    if (raw.context) parts.push(raw.context);
    parts.push("Verify the date on your original document.");
    return {
      label: raw.label,
      date: formatUsDate(date),
      daysLeft,
      source: raw.source,
      derivation: parts.join(" "),
      basis: "received_date",
    };
  }

  const earliest = noticeParsed
    ? `notice dated ${noticeDate} + ${days} days (${formatUsDate(addUtcDays(noticeParsed, days))})`
    : null;
  const ifToday = `today + ${days} days (${formatUsDate(addUtcDays(now, days))})`;

  const parts = [
    "This window counts from the day you received the notice, and we don't have that date.",
  ];
  if (earliest) parts.push(`Earliest possible: ${earliest}.`);
  parts.push(`If you received it today: ${ifToday}.`);
  if (raw.context) parts.push(raw.context);
  parts.push(
    "Add the date you received this document to see your personal deadline. Verify on your original letter.",
  );

  return {
    label: raw.label,
    date: null,
    daysLeft: null,
    source: raw.source,
    derivation: parts.join(" "),
    basis: "estimate_range",
  };
}

export function buildDeadline(
  raw: RawDeadline,
  now: Date,
  receivedAt: Date | null = null,
): AnalysisDeadline {
  const noticeParsed = parseUsDate(raw.noticeDate);
  const noticeDate = noticeParsed ? raw.noticeDate : null;

  const printed = parseUsDate(raw.date) ? raw.date : null;
  if (printed) {
    const parsed = parseUsDate(printed)!;
    const problem = implausibility(parsed, noticeParsed, now);
    if (problem) return unconfirmed(raw, problem);

    const daysLeft = daysUntil(parsed, now);
    let derivation = deadlineDerivation({
      date: printed,
      noticeDate: null,
      referenceDays: null,
      daysLeft,
      now,
    });
    const computed =
      noticeParsed && raw.referenceDays
        ? addUtcDays(noticeParsed, raw.referenceDays)
        : null;
    if (computed && computed.getTime() !== parsed.getTime()) {
      derivation = `${derivation} The printed date differs from the notice date plus ${raw.referenceDays} days (${formatUsDate(computed)}). Check which one your letter means.`;
    }
    return {
      label: raw.label,
      date: printed,
      daysLeft,
      source: raw.source,
      derivation,
      basis: "notice_date",
    };
  }

  if (raw.windowBasis === "receipt_date" && raw.referenceDays) {
    return receiptBased(raw, { noticeDate, noticeParsed, now, receivedAt });
  }

  // Fallback: the notice date plus the number of days the document states.
  // Statutory windows (for example CP2000 responses) run from that printed
  // notice date, not from receipt.
  const computed =
    noticeParsed && raw.referenceDays
      ? addUtcDays(noticeParsed, raw.referenceDays)
      : null;
  if (!computed) {
    return {
      label: raw.label,
      date: null,
      daysLeft: null,
      source: raw.source,
      derivation: null,
      basis: null,
    };
  }

  const problem = implausibility(computed, noticeParsed, now);
  if (problem) return unconfirmed(raw, problem);

  const date = formatUsDate(computed);
  const daysLeft = daysUntil(computed, now);
  return {
    label: raw.label,
    date,
    daysLeft,
    source: raw.source,
    derivation: deadlineDerivation({
      date,
      noticeDate,
      referenceDays: raw.referenceDays,
      daysLeft,
      now,
    }),
    basis: "notice_date",
  };
}

// Table-backed appeal window (the moat in §5). It is only added when the
// document carries a matched claim code (a denial context) and the model did
// not already extract a window at least this long.
export function medicalAppealDeadline({
  documentType,
  codes,
  deadlines,
  now,
  receivedAt,
}: {
  documentType: DocumentType;
  codes: CodeReference[];
  deadlines: RawDeadline[];
  now: Date;
  receivedAt: Date | null;
}): StoredDeadline | null {
  if (documentType !== "medical_bill" || codes.length === 0) return null;
  if (
    deadlines.some(
      (deadline) =>
        (deadline.referenceDays ?? 0) >= medicalAppealWindow.referenceDays,
    )
  ) {
    return null;
  }

  const noticeDate =
    deadlines
      .map((deadline) =>
        parseUsDate(deadline.noticeDate) ? deadline.noticeDate : null,
      )
      .find((value) => value !== null) ?? null;

  const raw: RawDeadline = {
    label: "Internal insurance appeal window",
    date: null,
    noticeDate,
    referenceDays: medicalAppealWindow.referenceDays,
    source: medicalAppealWindow.source,
    windowBasis: "receipt_date",
    context: "Reference: Healthcare.gov internal appeals guidance.",
  };

  return { ...buildDeadline(raw, now, receivedAt), raw };
}

export function recomputeDeadlines(
  entries: unknown,
  now: Date,
  receivedAt: Date | null,
): unknown {
  if (!Array.isArray(entries)) return entries;
  return entries.map((entry) => {
    if (!entry || typeof entry !== "object") return entry;
    const stored = entry as Partial<StoredDeadline>;
    if (!stored.raw || typeof stored.raw !== "object") return entry;
    return { ...buildDeadline(stored.raw, now, receivedAt), raw: stored.raw };
  });
}
