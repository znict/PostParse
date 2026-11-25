import type { CodeReference, DocumentType } from "@/lib/postparse/contracts";
import { medicalCodes } from "./medical";
import { parkingCodes } from "./parking";
import { taxCodes } from "./tax";

type Reference = NonNullable<CodeReference["reference"]>;

function lookup(documentType: DocumentType, code: string): Reference | null {
  if (documentType === "medical_bill") {
    const entry = medicalCodes[code as keyof typeof medicalCodes];
    if (!entry) return null;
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
    const code = raw.code.trim().toUpperCase();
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
