import type { CodeReference, DocumentType } from "@/lib/postparse/contracts";
import { canonicalizeCode } from "./canonical";
import { claimGroupCodes, claimReasonCodes, medicalCodes } from "./medical";
import { parkingCodes } from "./parking";
import { taxCodes } from "./tax";

type Reference = NonNullable<CodeReference["reference"]>;

// "PR-1", "CO-97", and similar: a group code plus a reason code. Hand-written
// entries in medicalCodes (such as CO-45) take precedence over this lookup.
function medicalComposite(code: string): Reference | null {
  const match = /^(CO|PR|OA|PI)-(\d{1,4})$/.exec(code);
  if (!match) return null;

  const group = claimGroupCodes[match[1]];
  const reason = claimReasonCodes[Number(match[2])];
  if (!group || !reason) return null;

  return {
    title: reason.title,
    explanation: `${group.explanation} ${reason.explanation}`,
    sourceUrl: reason.sourceUrl,
    verificationHint:
      "Check your explanation of benefits and ask your insurer or provider what, if anything, you owe. A reason code and group code alone do not show your balance.",
  };
}

function lookup(documentType: DocumentType, code: string): Reference | null {
  if (documentType === "medical_bill") {
    const entry = medicalCodes[code as keyof typeof medicalCodes];
    if (!entry) return medicalComposite(code);
    return {
      title: entry.title,
      explanation: entry.explanation,
      sourceUrl: entry.sourceUrl,
      verificationHint: entry.verificationHint,
    };
  }

  if (documentType === "tax_notice") {
    const entry = taxCodes[code as keyof typeof taxCodes];
    if (!entry) return null;
    return {
      title: entry.title,
      explanation: entry.explanation,
      sourceUrl: entry.sourceUrl,
      verificationHint: entry.verificationHint,
    };
  }

  if (documentType === "parking_ticket") {
    const entry = parkingCodes[code as keyof typeof parkingCodes];
    if (!entry) return null;
    return {
      title: entry.title,
      explanation: entry.explanation,
      sourceUrl: entry.sourceUrl,
      jurisdiction: entry.jurisdiction,
      verificationHint: entry.verificationHint,
    };
  }

  return null;
}

export function normalizeCodes(
  documentType: DocumentType,
  rawCodes: { code: string; source: string }[],
): CodeReference[] {
  const seen = new Set<string>();
  const matches: CodeReference[] = [];

  for (const raw of rawCodes) {
    const code = canonicalizeCode(documentType, raw.code);
    if (!code || seen.has(code)) continue;
    seen.add(code);
    matches.push({
      code,
      source: raw.source,
      reference: lookup(documentType, code),
    });
  }

  return matches;
}
