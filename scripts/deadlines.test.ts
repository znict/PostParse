import assert from "node:assert/strict";
import test from "node:test";
import { buildDeadline } from "../src/lib/postparse/deadlines";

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
