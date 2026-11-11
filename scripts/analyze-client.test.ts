import assert from "node:assert/strict";
import test from "node:test";
import {
  analyzeClient,
  billingClient,
  sampleAnalysis,
  validateUpload,
  type Stage,
} from "../src/lib/postparse/analyze-client";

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
    "application/pdf",
  ])
    assert.equal(
      validateUpload(new File(["sample"], "document", { type })),
      null,
    );
});
test("demo exposes progress, fixture, and in-memory history without remote calls", async () => {
  assert.equal((await analyzeClient.history()).length, 0);
  const phases: Stage[] = [];
  const result = await analyzeClient.analyze(
    new File(["sample"], "sample.png", { type: "image/png" }),
    (stage) => phases.push(stage),
    new AbortController().signal,
  );
  assert.deepEqual(phases, ["uploading", "reading", "decoding", "done"]);
  assert.equal(result.id, "sample");
  assert.equal((await analyzeClient.history()).length, 1);
  assert.equal((await analyzeClient.usage()).count, 1);
  assert.equal(await analyzeClient.getAnalysis("missing"), null);
  assert.equal(
    (await analyzeClient.getAnalysis(result.id))?.model,
    "local-fixture",
  );
});
test("aborted analysis does not advance", async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    analyzeClient.analyze(
      new File(["sample"], "sample.png", { type: "image/png" }),
      () => assert.fail("Unexpected progress"),
      controller.signal,
    ),
    { name: "AbortError" },
  );
});
test("fictional deadline arithmetic uses the notice date and explicit sample reference date", () => {
  const notice = Date.UTC(2026, 10, 2);
  const deadline = Date.UTC(2026, 11, 2);
  assert.equal((deadline - notice) / 86_400_000, 30);
  assert.equal(
    (deadline - Date.UTC(2026, 10, 10)) / 86_400_000,
    sampleAnalysis.deadlines[0].daysLeft,
  );
  assert.equal(sampleAnalysis.summary.amount, null);
  assert.equal(sampleAnalysis.summary.confidence, "low");
});
test("checkout explicitly does not charge", async () => {
  assert.match((await billingClient.checkout()).message, /not been charged/);
});
