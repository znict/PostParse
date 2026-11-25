import type { DocumentType } from "@/lib/postparse/contracts";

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

export function deadlineBadge(daysLeft: number | null) {
  if (daysLeft === null) return "Date not stated";
  if (daysLeft < 0) return `${Math.abs(daysLeft)} days past the date`;
  if (daysLeft === 0) return "Due today";
  return `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
}
