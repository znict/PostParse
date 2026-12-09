import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDeadlineCalendar,
  escapeIcsText,
  foldIcsLine,
} from "../src/lib/postparse/ics";
import {
  CALENDAR_CAVEAT,
  deadlineCalendarLinks,
} from "../src/lib/postparse/display";

const now = new Date(Date.UTC(2026, 10, 20, 12, 0, 0));

function unfold(value: string) {
  return value
    .replace(/\r\n$/, "")
    .split("\r\n")
    .map((line, index) =>
      index > 0 && line.startsWith(" ") ? line.slice(1) : line,
    )
    .join("");
}

function physicalLines(value: string) {
  return value.replace(/\r\n$/, "").split("\r\n");
}

test("escapeIcsText escapes backslashes first, then newlines, semicolons and commas", () => {
  assert.equal(
    escapeIcsText("a\\b;c,d\ne"),
    "a\\\\b\\;c\\,d\\ne",
  );
  assert.equal(escapeIcsText("plain text"), "plain text");
});

test("foldIcsLine keeps every line within 75 octets and survives unfold", () => {
  const line = `DESCRIPTION:${"word ".repeat(60)}end`;
  const folded = foldIcsLine(line);
  const lines = physicalLines(folded);

  assert.ok(lines.length > 1);
  for (const physical of lines) {
    assert.ok(
      new TextEncoder().encode(physical).length <= 75,
      `line too long: ${physical}`,
    );
  }
  for (const continuation of lines.slice(1)) {
    assert.equal(continuation[0], " ");
  }
  assert.equal(unfold(folded), line);
});

test("folding never splits a multibyte character", () => {
  const line = `SUMMARY:${"📅".repeat(80)}`;
  const folded = foldIcsLine(line);
  for (const physical of physicalLines(folded)) {
    assert.ok(!physical.includes("\uFFFD"));
    assert.ok(new TextEncoder().encode(physical).length <= 75);
  }
  assert.equal(unfold(folded), line);
});

test("buildDeadlineCalendar returns null when nothing carries a date", () => {
  assert.equal(buildDeadlineCalendar({ analysisId: "a1", deadlines: [] }), null);
  assert.equal(
    buildDeadlineCalendar({
      analysisId: "a1",
      deadlines: [{ label: "No date", date: null, derivation: null }],
    }),
    null,
  );
});

test("buildDeadlineCalendar emits all-day events with both alarms and the caveat", () => {
  const ics = buildDeadlineCalendar({
    analysisId: "abc123",
    now,
    deadlines: [
      {
        label: "Appeal the denial",
        date: "05/19/2027",
        derivation: "Received 11/20/2026 + 180 days.",
      },
      {
        label: "Respond to the notice",
        date: "12/02/2026",
        derivation: "Notice dated 11/02/2026 + 30 days.",
      },
      { label: "No date", date: null, derivation: null },
    ],
  });

  assert.ok(ics);
  assert.ok(ics.endsWith("\r\n"));
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 2);
  assert.equal(ics.match(/BEGIN:VALARM/g)?.length, 4);
  assert.equal(ics.match(/TRIGGER:-P7D/g)?.length, 2);
  assert.equal(ics.match(/TRIGGER:-P1D/g)?.length, 2);
  assert.match(ics, /DTSTAMP:20261120T120000Z/);
  assert.match(ics, /UID:abc123-0@postparse/);
  assert.match(ics, /DTSTART;VALUE=DATE:20270519/);
  assert.match(ics, /DTEND;VALUE=DATE:20270520/);
  assert.match(ics, /SUMMARY:PostParse deadline: Appeal the denial/);
  assert.match(ics, /Computed estimate/);
  assert.match(ics, /Received 11\/20\/2026 \+ 180 days\./);
  // The caveat sits inside a folded DESCRIPTION line.
  assert.ok(unfold(ics).includes(`DESCRIPTION:${escapeIcsText(`Received 11/20/2026 + 180 days.\n\n${CALENDAR_CAVEAT}`)}`));
  assert.ok(!ics.includes("No date"));

  for (const physical of physicalLines(ics)) {
    assert.ok(
      new TextEncoder().encode(physical).length <= 75,
      `line too long: ${physical}`,
    );
  }
});

test("calendar deep links use inclusive start and exclusive end dates", () => {
  const links = deadlineCalendarLinks({
    label: "Appeal the denial",
    date: "05/19/2027",
    derivation: "Received 11/20/2026 + 180 days.",
  });

  assert.ok(links);
  const google = new URL(links.google);
  assert.equal(google.hostname, "calendar.google.com");
  assert.equal(google.searchParams.get("action"), "TEMPLATE");
  assert.equal(google.searchParams.get("dates"), "20270519/20270520");
  assert.match(google.searchParams.get("text") ?? "", /Appeal the denial/);
  assert.match(google.searchParams.get("details") ?? "", /Computed estimate/);

  const outlook = new URL(links.outlook);
  assert.equal(outlook.searchParams.get("rru"), "addevent");
  assert.equal(outlook.searchParams.get("startdt"), "2027-05-19");
  assert.equal(outlook.searchParams.get("enddt"), "2027-05-20");
  assert.equal(outlook.searchParams.get("allday"), "true");

  assert.equal(
    deadlineCalendarLinks({ label: "x", date: null, derivation: null }),
    null,
  );
});
