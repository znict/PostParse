import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDeadline,
  medicalAppealDeadline,
  recomputeDeadlines,
} from "../src/lib/postparse/deadlines";
import {
  isFutureDay,
  parseReceivedAtInput,
} from "../src/lib/postparse/dates";
import type { CodeReference } from "../src/lib/postparse/contracts";

const now = new Date(Date.UTC(2026, 10, 20)); // 11/20/2026

function raw(overrides: Partial<Parameters<typeof buildDeadline>[0]> = {}) {
  return {
    label: "Respond to the notice",
    date: null,
    noticeDate: null,
    referenceDays: null,
    source: "Respond within 30 days of the date of this notice.",
    ...overrides,
  };
}

test("a printed date is kept and explained as printed", () => {
  const result = buildDeadline(raw({ date: "12/15/2026" }), now);
  assert.equal(result.date, "12/15/2026");
  assert.equal(result.daysLeft, 25);
  assert.match(result.derivation ?? "", /printed on the document/);
});

test("without a printed date the notice date plus stated days is used", () => {
  const result = buildDeadline(
    raw({ noticeDate: "11/02/2026", referenceDays: 30 }),
    now,
  );
  assert.equal(result.date, "12/02/2026");
  assert.equal(result.daysLeft, 12);
  assert.match(result.derivation ?? "", /Notice dated 11\/02\/2026 \+ 30 days/);
});

test("a printed date that disagrees with notice plus days is kept and flagged", () => {
  const result = buildDeadline(
    raw({ date: "12/01/2026", noticeDate: "11/02/2026", referenceDays: 30 }),
    now,
  );
  assert.equal(result.date, "12/01/2026");
  assert.match(result.derivation ?? "", /printed on the document/);
  assert.match(
    result.derivation ?? "",
    /differs from the notice date plus 30 days \(12\/02\/2026\)/,
  );
});

test("a date before the notice date is rejected as a likely misread", () => {
  const result = buildDeadline(
    raw({ date: "10/01/2026", noticeDate: "11/02/2026" }),
    now,
  );
  assert.equal(result.date, null);
  assert.equal(result.daysLeft, null);
  assert.match(result.derivation ?? "", /earlier than the notice date/);
  assert.match(result.derivation ?? "", /Check your original letter/);
});

test("a date years in the future is rejected", () => {
  const result = buildDeadline(raw({ date: "03/15/2062" }), now);
  assert.equal(result.date, null);
  assert.match(result.derivation ?? "", /more than three years away/);
});

test("a date years in the past is rejected", () => {
  const result = buildDeadline(raw({ date: "01/01/2020" }), now);
  assert.equal(result.date, null);
  assert.match(result.derivation ?? "", /more than two years in the past/);
});

test("a recently passed date is kept and shown as past", () => {
  const result = buildDeadline(raw({ date: "11/10/2026" }), now);
  assert.equal(result.date, "11/10/2026");
  assert.equal(result.daysLeft, -10);
  assert.match(result.derivation ?? "", /10 days past the date/);
});

test("no date and no notice date stays empty without inventing one", () => {
  const result = buildDeadline(raw(), now);
  assert.equal(result.date, null);
  assert.equal(result.daysLeft, null);
  assert.equal(result.derivation, null);
});

test("an invalid calendar date is treated as missing", () => {
  const result = buildDeadline(raw({ date: "02/31/2027" }), now);
  assert.equal(result.date, null);
});

// §5 rule 4: windows that count from receipt.
const appeal = () =>
  raw({
    label: "Internal insurance appeal",
    noticeDate: "12/01/2025",
    referenceDays: 180,
    windowBasis: "receipt_date",
    source:
      "You must file your internal appeal within 180 days of receiving notice that your claim was denied.",
  });

test("a notice older than 180 days with receivedAt today is a LIVE deadline", () => {
  // Notice dated 12/01/2025, received today (11/20/2026): the printed date is
  // long past, but the appeal clock starts at receipt, so 180 days remain.
  const result = buildDeadline(appeal(), now, new Date(Date.UTC(2026, 10, 20)));
  assert.equal(result.basis, "received_date");
  assert.equal(result.date, "05/19/2027");
  assert.equal(result.daysLeft, 180);
  assert.match(result.derivation ?? "", /Received 11\/20\/2026 \+ 180 days\./);
  assert.match(result.derivation ?? "", /180 days left as of 11\/20\/2026\./);
  assert.match(result.derivation ?? "", /Verify the date on your original/);
});

test("without a received date the appeal window is a labeled range, never one date", () => {
  const result = buildDeadline(appeal(), now, null);
  assert.equal(result.basis, "estimate_range");
  assert.equal(result.date, null);
  assert.equal(result.daysLeft, null);
  assert.match(
    result.derivation ?? "",
    /Earliest possible: notice dated 12\/01\/2025 \+ 180 days \(05\/30\/2026\)\./,
  );
  assert.match(
    result.derivation ?? "",
    /If you received it today: today \+ 180 days \(05\/19\/2027\)\./,
  );
  assert.match(result.derivation ?? "", /Add the date you received this document/);
});

test("a received date earlier than the notice date is flagged", () => {
  const result = buildDeadline(appeal(), now, new Date(Date.UTC(2025, 10, 20)));
  assert.equal(result.basis, "received_date");
  assert.match(
    result.derivation ?? "",
    /received date you entered is earlier than the notice date \(12\/01\/2025\)/,
  );
});

test("a printed date beats a receipt-based window", () => {
  const result = buildDeadline(
    raw({
      date: "01/15/2027",
      noticeDate: "12/01/2026",
      referenceDays: 180,
      windowBasis: "receipt_date",
    }),
    now,
    new Date(Date.UTC(2026, 10, 20)),
  );
  assert.equal(result.basis, "notice_date");
  assert.equal(result.date, "01/15/2027");
});

test("statutory windows without windowBasis still run from the notice date", () => {
  const result = buildDeadline(
    raw({
      noticeDate: "11/02/2026",
      referenceDays: 30,
      windowBasis: "printed_notice_date",
    }),
    now,
    new Date(Date.UTC(2026, 10, 20)),
  );
  assert.equal(result.basis, "notice_date");
  assert.equal(result.date, "12/02/2026");
});

const code: CodeReference = {
  code: "CO-16",
  source: "CO-16",
  reference: null,
};

test("medical denial codes add the 180-day receipt-based appeal window", () => {
  const result = medicalAppealDeadline({
    documentType: "medical_bill",
    codes: [code],
    deadlines: [raw({ noticeDate: "12/01/2025" })],
    now,
    receivedAt: new Date(Date.UTC(2026, 10, 20)),
  });
  assert.ok(result);
  assert.equal(result.basis, "received_date");
  assert.equal(result.daysLeft, 180);
  assert.equal(result.raw.referenceDays, 180);
  assert.equal(result.raw.windowBasis, "receipt_date");
  assert.match(result.derivation ?? "", /Healthcare\.gov/);
});

test("the appeal window is not added without codes or for other document types", () => {
  const base = {
    deadlines: [],
    now,
    receivedAt: null,
  };
  assert.equal(
    medicalAppealDeadline({ ...base, documentType: "medical_bill", codes: [] }),
    null,
  );
  assert.equal(
    medicalAppealDeadline({
      ...base,
      documentType: "tax_notice",
      codes: [code],
    }),
    null,
  );
});

test("the appeal window is not duplicated when the letter already states it", () => {
  const result = medicalAppealDeadline({
    documentType: "medical_bill",
    codes: [code],
    deadlines: [raw({ noticeDate: "12/01/2025", referenceDays: 180 })],
    now,
    receivedAt: null,
  });
  assert.equal(result, null);
});

test("recomputeDeadlines applies a new received date and keeps raw inputs", () => {
  const stored = {
    ...buildDeadline(appeal(), now, null),
    raw: appeal(),
  };
  const legacy = {
    label: "Old entry",
    date: "12/15/2026",
    daysLeft: 25,
    source: "Printed",
    derivation: null,
    basis: null,
  };

  const updated = recomputeDeadlines(
    [stored, legacy],
    now,
    new Date(Date.UTC(2026, 10, 20)),
  ) as Array<Record<string, unknown>>;

  assert.equal(updated[0].date, "05/19/2027");
  assert.equal(updated[0].basis, "received_date");
  assert.deepEqual(updated[0].raw, appeal());
  assert.equal(updated[1], legacy);
});

test("recomputeDeadlines leaves non-array input alone", () => {
  assert.equal(recomputeDeadlines(null, now, null), null);
  assert.deepEqual(recomputeDeadlines({ a: 1 }, now, null), { a: 1 });
});

test("parseReceivedAtInput accepts ISO and US dates and rejects junk", () => {
  assert.equal(
    parseReceivedAtInput("2026-11-20")?.toISOString(),
    "2026-11-20T00:00:00.000Z",
  );
  assert.equal(
    parseReceivedAtInput("11/20/2026")?.toISOString(),
    "2026-11-20T00:00:00.000Z",
  );
  assert.equal(parseReceivedAtInput("2026-02-31"), null);
  assert.equal(parseReceivedAtInput("yesterday"), null);
  assert.equal(parseReceivedAtInput(""), null);
  assert.equal(parseReceivedAtInput(null), null);
});

test("isFutureDay compares calendar days, not clock time", () => {
  const lateToday = new Date(Date.UTC(2026, 10, 20, 23, 59));
  const today = new Date(Date.UTC(2026, 10, 20));
  const tomorrow = new Date(Date.UTC(2026, 10, 21));
  assert.equal(isFutureDay(today, lateToday), false);
  assert.equal(isFutureDay(tomorrow, lateToday), true);
});

