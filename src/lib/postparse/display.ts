import type { DeadlineBasis, DocumentType } from "@/lib/postparse/contracts";
import { addUtcDays, parseUsDate } from "@/lib/postparse/dates";

export const CALENDAR_CAVEAT =
  "Computed estimate — confirm with the issuer. PostParse is not legal, medical, or tax advice.";

const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  medical_bill: "Medical bill",
  parking_ticket: "Parking ticket",
  tax_notice: "Tax notice",
  hoa_letter: "HOA letter",
  unknown: "Document",
};

export function documentTypeLabel(type: DocumentType) {
  return DOCUMENT_TYPE_LABELS[type];
}

export function formatIsoDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${month}/${day}/${date.getUTCFullYear()}`;
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatCents(cents: number | null) {
  return cents === null ? null : currency.format(cents / 100);
}

export function deadlineBadge(
  daysLeft: number | null,
  basis?: DeadlineBasis | null,
) {
  if (daysLeft === null) {
    return basis === "estimate_range" ? "Add received date" : "Date not stated";
  }
  if (daysLeft < 0) return `${Math.abs(daysLeft)} days past the date`;
  if (daysLeft === 0) return "Due today";
  return `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
}

export type DeadlineTone = "overdue" | "soon" | "neutral";

// Urgency is color-coded, never flashed (AGENTS.md §11). Estimate ranges carry
// no daysLeft, so they stay neutral instead of guessing a tone.
export function deadlineTone(daysLeft: number | null): DeadlineTone {
  if (daysLeft === null) return "neutral";
  if (daysLeft < 0) return "overdue";
  if (daysLeft <= 7) return "soon";
  return "neutral";
}

function compactDate(date: Date) {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${date.getUTCFullYear()}${month}${day}`;
}

function isoDate(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

// Deep links for one deadline. Google and Outlook both use inclusive start /
// exclusive end dates, so an all-day event on 12/02/2026 ends 12/03/2026.
export function deadlineCalendarLinks(deadline: {
  label: string;
  date: string | null;
  derivation: string | null;
}) {
  const start = parseUsDate(deadline.date);
  if (!start) return null;
  const end = addUtcDays(start, 1);
  const summary = `PostParse deadline: ${deadline.label}`;
  const details = [deadline.derivation, CALENDAR_CAVEAT]
    .filter(Boolean)
    .join("\n\n");

  const google = new URLSearchParams({
    action: "TEMPLATE",
    text: summary,
    dates: `${compactDate(start)}/${compactDate(end)}`,
    details,
  });
  const outlook = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: summary,
    startdt: isoDate(start),
    enddt: isoDate(end),
    allday: "true",
    body: details,
  });

  return {
    google: `https://calendar.google.com/calendar/render?${google.toString()}`,
    outlook: `https://outlook.live.com/calendar/0/deeplink/compose?${outlook.toString()}`,
  };
}
