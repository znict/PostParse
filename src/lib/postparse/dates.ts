const US_DATE = /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/(\d{4})$/;
const ISO_DATE = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

function utcDate(year: number, month: number, day: number) {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function parseUsDate(value: string | null): Date | null {
  if (!value) return null;
  const match = US_DATE.exec(value.trim());
  if (!match) return null;
  return utcDate(Number(match[3]), Number(match[1]), Number(match[2]));
}

export function parseIsoDate(value: string | null): Date | null {
  if (!value) return null;
  const match = ISO_DATE.exec(value.trim());
  if (!match) return null;
  return utcDate(Number(match[1]), Number(match[2]), Number(match[3]));
}

// "When did you receive this?" accepts a native date input (YYYY-MM-DD) or a
// typed US date. Anything else is rejected rather than guessed.
export function parseReceivedAtInput(value: string | null | undefined) {
  if (!value) return null;
  return parseIsoDate(value) ?? parseUsDate(value);
}


export function formatUsDate(date: Date) {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${month}/${day}/${date.getUTCFullYear()}`;
}

function todayUtc(now = new Date()) {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
}

export function addUtcDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 86_400_000);
}

export function isFutureDay(date: Date, now = new Date()) {
  return date.getTime() > todayUtc(now).getTime();
}


export function daysUntil(date: Date, now = new Date()) {
  return Math.round((date.getTime() - todayUtc(now).getTime()) / 86_400_000);
}

export function deadlineDerivation({
  date,
  noticeDate,
  referenceDays,
  daysLeft,
  now = new Date(),
}: {
  date: string | null;
  noticeDate: string | null;
  referenceDays: number | null;
  daysLeft: number | null;
  now?: Date;
}) {
  if (!date) return null;

  const parts: string[] = [];
  if (noticeDate && referenceDays) {
    parts.push(`Notice dated ${noticeDate} + ${referenceDays} days.`);
  } else {
    parts.push(`Deadline date printed on the document: ${date}.`);
  }

  if (daysLeft !== null) {
    const count =
      daysLeft >= 0
        ? `${daysLeft} days left`
        : `${Math.abs(daysLeft)} days past the date`;
    parts.push(`${count} as of ${formatUsDate(now)}.`);
  }

  parts.push("Verify the date on your original document.");
  return parts.join(" ");
}
