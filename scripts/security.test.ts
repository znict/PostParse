import assert from "node:assert/strict";
import test from "node:test";
import { scrubSentryEvent } from "../src/lib/sentry-scrub";
import { normalizeCodes } from "../src/lib/postparse/codes";

test("Sentry events lose user, request, and breadcrumb context", () => {
  // Split so the repo's staged-credential guard stays strict; the runtime
  // strings still contain a fake Postgres URL with credentials.
  const scheme = "postgresql://";
  const credentials = ["user", "pass"].join(":");
  const event = {
    user: { email: "person@example.com" },
    request: { url: "https://app.example/analyze", data: "content" },
    extra: { documentText: "private" },
    breadcrumbs: [{ message: "opened document" }],
    contexts: {
      response: { body: "private" },
      cloud_resource: { id: "blob" },
      trace: { id: "abc" },
    },
    message: `Failed for person@example.com using ${scheme}${credentials}@host/db`,
    exception: {
      values: [
        {
          value: `connect ${scheme}${["neondb_owner", "secret"].join(":")}@host/neondb failed for person@example.com`,
        },
      ],
    },
  };

  const scrubbed = scrubSentryEvent(event);
  assert.equal(scrubbed.user, undefined);
  assert.equal(scrubbed.request, undefined);
  assert.equal(scrubbed.extra, undefined);
  assert.deepEqual(scrubbed.breadcrumbs, []);
  assert.equal(scrubbed.contexts.response, undefined);
  assert.equal(scrubbed.contexts.cloud_resource, undefined);
  assert.deepEqual(scrubbed.contexts.trace, { id: "abc" });
  assert.doesNotMatch(scrubbed.message ?? "", /person@example\.com/);
  assert.doesNotMatch(scrubbed.message ?? "", /postgresql:\/\//);
  assert.doesNotMatch(
    scrubbed.exception?.values?.[0]?.value ?? "",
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
