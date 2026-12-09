import { addUtcDays, parseUsDate } from "@/lib/postparse/dates";
import { CALENDAR_CAVEAT } from "@/lib/postparse/display";

export { CALENDAR_CAVEAT };

export type IcsDeadline = {
  label: string;
  date: string | null;
  derivation: string | null;
};

function ymd(date: Date) {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${date.getUTCFullYear()}${month}${day}`;
}

function stamp(date: Date) {
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  const seconds = String(date.getUTCSeconds()).padStart(2, "0");
  return `${ymd(date)}T${hours}${minutes}${seconds}Z`;
}

// RFC 5545 3.3.11 TEXT escaping: backslash first, then newlines, then ; and ,
export function escapeIcsText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

// RFC 5545 3.1: no line longer than 75 octets; continuation lines start with
// one space. Fold on UTF-8 byte length so multibyte characters are never split.
export function foldIcsLine(line: string) {
  const encoder = new TextEncoder();
  const chunks: string[] = [];
  let current = "";
  let bytes = 0;

  for (const char of line) {
    const size = encoder.encode(char).length;
    const limit = chunks.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      chunks.push(current);
      current = char;
      bytes = size;
    } else {
      current += char;
      bytes += size;
    }
  }
  chunks.push(current);
  return chunks.map((chunk, index) => (index === 0 ? chunk : ` ${chunk}`)).join("\r\n");
}

export function datedDeadlines<T extends IcsDeadline>(deadlines: T[]) {
  return deadlines.filter(
    (deadline) => deadline.date !== null && parseUsDate(deadline.date) !== null,
  );
}

// One all-day event per dated deadline with alarms at 7 days and 1 day.
// Returns null when nothing in the analysis carries a date.
export function buildDeadlineCalendar({
  analysisId,
  deadlines,
  now = new Date(),
}: {
  analysisId: string;
  deadlines: IcsDeadline[];
  now?: Date;
}) {
  const dated = datedDeadlines(deadlines);
  if (!dated.length) return null;

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PostParse//Deadlines//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  dated.forEach((deadline, index) => {
    const start = parseUsDate(deadline.date)!;
    const end = addUtcDays(start, 1);
    const summary = `PostParse deadline: ${deadline.label}`;
    const description = [deadline.derivation, CALENDAR_CAVEAT]
      .filter(Boolean)
      .join("\n\n");

    lines.push(
      "BEGIN:VEVENT",
      `UID:${escapeIcsText(`${analysisId}-${index}@postparse`)}`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART;VALUE=DATE:${ymd(start)}`,
      `DTEND;VALUE=DATE:${ymd(end)}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
    );

    for (const trigger of ["-P7D", "-P1D"]) {
      lines.push(
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `TRIGGER:${trigger}`,
        `DESCRIPTION:${escapeIcsText(summary)}`,
        "END:VALARM",
      );
    }

    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");
  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}
