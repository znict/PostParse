import assert from "node:assert/strict";
import test from "node:test";
import { isApiError } from "../src/lib/postparse/contracts";
import { validateUpload } from "../src/lib/postparse/analyze-client";
import {
  daysUntil,
  deadlineDerivation,
  formatUsDate,
  parseUsDate,
} from "../src/lib/postparse/dates";
import {
  deadlineBadge,
  documentTypeLabel,
  formatCents,
} from "../src/lib/postparse/display";

test("upload boundaries reject empty, oversized, and unsupported files", () => {
  assert.match(
    validateUpload(new File([], "empty.png", { type: "image/png" }))!,
    /empty/,
  );
  assert.match(
    validateUpload(new File(["text"], "file.txt", { type: "text/plain" }))!,
    /JPG/,
  );
  assert.match(
    validateUpload(
      new File([new Uint8Array(10 * 1024 * 1024 + 1)], "large.png", {
        type: "image/png",
      }),
    )!,
    /too large/,
  );
  for (const type of [
    "image/jpeg",
    "image/png",
    "image/heic",
    "image/heif",
    "application/pdf",
  ])
    assert.equal(
      validateUpload(new File(["sample"], "document", { type })),
      null,
    );
});

test("deadline arithmetic uses the printed date, not today", () => {
  const notice = parseUsDate("11/02/2026");
  const deadline = parseUsDate("12/02/2026");
  assert.ok(notice && deadline);
  assert.equal((deadline.getTime() - notice.getTime()) / 86_400_000, 30);
  assert.equal(
    daysUntil(deadline, new Date("2026-11-10T18:30:00Z")),
    22,
  );
  assert.equal(daysUntil(deadline, new Date("2026-11-10T00:00:00Z")), 22);
  assert.equal(formatUsDate(deadline), "12/02/2026");
});

test("derivation always cites the notice date and asks for verification", () => {
  const derivation = deadlineDerivation({
    date: "12/02/2026",
    noticeDate: "11/02/2026",
    referenceDays: 30,
    daysLeft: 22,
    now: new Date("2026-11-10T12:00:00Z"),
  });
  assert.match(derivation!, /Notice dated 11\/02\/2026 \+ 30 days/);
  assert.match(derivation!, /22 days left as of 11\/10\/2026/);
  assert.match(derivation!, /Verify the date on your original document/);
});

test("invalid printed dates resolve to null instead of a guessed date", () => {
  assert.equal(parseUsDate("02/30/2026"), null);
  assert.equal(parseUsDate("2026-11-02"), null);
  assert.equal(parseUsDate(""), null);
});

test("display helpers keep unknown values explicit", () => {
  assert.equal(formatCents(null), null);
  assert.equal(formatCents(499), "$4.99");
  assert.equal(deadlineBadge(null), "Date not stated");
  assert.equal(deadlineBadge(0), "Due today");
  assert.equal(deadlineBadge(-3), "3 days past the date");
  assert.equal(documentTypeLabel("unknown"), "Document");
});

test("error envelopes are distinguishable from success envelopes", () => {
  assert.equal(
    isApiError({ error: { code: "QUOTA_EXCEEDED", message: "x", requestId: "r" } }),
    true,
  );
  assert.equal(isApiError({ data: { ok: true } }), false);
});
