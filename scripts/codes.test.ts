import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCodes } from "../src/lib/postparse/codes";
import { canonicalizeCode } from "../src/lib/postparse/codes/canonical";

test("printed variants of a medical code resolve to one canonical code", () => {
  for (const printed of ["CO 45", "co-45", "CO45", "CO-045", " co  45 "]) {
    assert.equal(canonicalizeCode("medical_bill", printed), "CO-45", printed);
  }

  const result = normalizeCodes("medical_bill", [
    { code: "CO 45", source: "CO 45 adjustment" },
    { code: "co-45", source: "duplicate quote" },
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].code, "CO-45");
  assert.equal(result[0].reference?.title, "A charge above the allowed amount");
});

test("a bare number is never guessed into a group", () => {
  assert.equal(canonicalizeCode("medical_bill", "45"), "45");
  const [match] = normalizeCodes("medical_bill", [
    { code: "45", source: "adjustment 45" },
  ]);
  assert.equal(match.reference, null);
});

test("patient responsibility codes resolve from group plus reason", () => {
  const [deductible, coinsurance, copay] = normalizeCodes("medical_bill", [
    { code: "PR-1", source: "PR 1" },
    { code: "pr 2", source: "PR 2" },
    { code: "PR3", source: "PR 3" },
  ]);
  assert.equal(deductible.reference?.title, "Deductible amount");
  assert.match(
    deductible.reference?.explanation ?? "",
    /Patient Responsibility/,
  );
  assert.equal(coinsurance.reference?.title, "Coinsurance amount");
  assert.equal(copay.reference?.title, "Co-payment amount");
  for (const match of [deductible, coinsurance, copay]) {
    assert.equal(
      match.reference?.sourceUrl,
      "https://x12.org/codes/claim-adjustment-reason-codes",
    );
  }
});

test("the same reason code reads differently under a different group", () => {
  const [contractual, patient] = normalizeCodes("medical_bill", [
    { code: "CO-45", source: "CO 45" },
    { code: "PR-45", source: "PR 45" },
  ]);
  assert.match(
    contractual.reference?.explanation ?? "",
    /not, by itself, a denial/,
  );
  assert.match(
    patient.reference?.explanation ?? "",
    /assigned this amount to you/,
  );
});

test("other common reason codes are explained under CO and OA groups", () => {
  const [bundled, authorization, duplicate] = normalizeCodes("medical_bill", [
    { code: "CO-97", source: "CO 97" },
    { code: "CO-197", source: "CO 197" },
    { code: "OA-18", source: "OA 18" },
  ]);
  assert.equal(bundled.reference?.title, "Included in another service");
  assert.equal(authorization.reference?.title, "Prior authorization missing");
  assert.equal(duplicate.reference?.title, "Duplicate claim or service");
});

test("unverified group codes and unknown reasons stay unmatched", () => {
  const [correction, unknown, nonsense] = normalizeCodes("medical_bill", [
    { code: "CR-1", source: "CR 1" },
    { code: "CO-9999", source: "CO 9999" },
    { code: "UNKNOWN-9", source: "code 9" },
  ]);
  assert.equal(correction.code, "CR-1");
  assert.equal(correction.reference, null);
  assert.equal(unknown.reference, null);
  assert.equal(nonsense.code, "UNKNOWN-9");
  assert.equal(nonsense.reference, null);
});

test("IRS notice codes match across spacing and case", () => {
  for (const printed of ["CP2000", "CP 2000", "cp-2000"]) {
    assert.equal(canonicalizeCode("tax_notice", printed), "CP2000", printed);
  }
  const [match] = normalizeCodes("tax_notice", [
    { code: "CP 2000", source: "Notice CP 2000" },
  ]);
  assert.equal(match.reference?.title, "A proposed change, not a bill");
  assert.equal(canonicalizeCode("tax_notice", "CP05"), "CP05");
  assert.equal(canonicalizeCode("tax_notice", "CP 3219A"), "CP3219A");
});

test("medical group codes are not applied to other document types", () => {
  const [asTax] = normalizeCodes("tax_notice", [
    { code: "PR-1", source: "PR 1" },
  ]);
  assert.equal(asTax.reference, null);
  const [asParking] = normalizeCodes("parking_ticket", [
    { code: "PR-1", source: "PR 1" },
  ]);
  assert.equal(asParking.reference, null);
});

test("parking codes keep their jurisdiction", () => {
  const [match] = normalizeCodes("parking_ticket", [
    { code: " 21 ", source: "Violation 21" },
  ]);
  assert.equal(match.code, "21");
  assert.equal(match.reference?.jurisdiction, "New York City");
});
