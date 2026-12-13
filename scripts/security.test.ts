import assert from "node:assert/strict";
import test from "node:test";
import { redactLogText } from "../src/lib/log-redact";
import { normalizeCodes } from "../src/lib/postparse/codes";

test("server log lines lose emails and database URLs", () => {
  // Split so the repo's staged-credential guard stays strict; the runtime
  // strings still contain a fake Postgres URL with credentials.
  const scheme = "postgresql://";
  const credentials = ["user", "pass"].join(":");
  const message = `Failed for person@example.com using ${scheme}${credentials}@host/db`;
  const stack = `connect ${scheme}${["neondb_owner", "secret"].join(":")}@host/neondb failed for person@example.com`;

  assert.doesNotMatch(redactLogText(message), /person@example\.com/);
  assert.doesNotMatch(redactLogText(message), /postgresql:\/\//);
  assert.doesNotMatch(
    redactLogText(stack),
    /neondb_owner|person@example\.com/,
  );
});

test("codes normalize case-insensitively within the document type only", () => {
  const medical = normalizeCodes("medical_bill", [
    { code: "co-45", source: "CO 45: charge exceeds fee schedule" },
    { code: "CO-45", source: "duplicate quote" },
    { code: "UNKNOWN-9", source: "code 9" },
  ]);
  assert.equal(medical.length, 2);
  assert.equal(medical[0].code, "CO-45");
  assert.ok(medical[0].reference?.sourceUrl.startsWith("https://x12.org/"));
  assert.equal(medical[1].code, "UNKNOWN-9");
  assert.equal(medical[1].reference, null);
  assert.equal(medical[1].source, "code 9");

  const asTax = normalizeCodes("tax_notice", [
    { code: "CO-45", source: "CO 45" },
  ]);
  assert.equal(asTax[0].reference, null);
});
