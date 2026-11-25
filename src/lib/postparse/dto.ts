import { z } from "zod";
import type { Analysis, DocumentType } from "@/lib/postparse/contracts";

const documentTypeSchema = z.enum([
  "medical_bill",
  "parking_ticket",
  "tax_notice",
  "hoa_letter",
  "unknown",
]);

const codeReferenceSchema = z.object({
  code: z.string(),
  source: z.string(),
  reference: z
    .object({
      title: z.string(),
      explanation: z.string(),
      sourceUrl: z.string(),
      jurisdiction: z.string().optional(),
      verificationHint: z.string(),
    })
    .nullable(),
});

const contentSchema = z.object({
  summary: z.object({
    title: z.string(),
    explanation: z.string(),
    source: z.string(),
    amountCents: z.number().int().nullable(),
    confidence: z.enum(["low", "high"]),
    codes: z.array(codeReferenceSchema).default([]),
  }),
  deadlines: z.array(
    z.object({
      label: z.string(),
      date: z.string().nullable(),
      daysLeft: z.number().int().nullable(),
      derivation: z.string().nullable(),
      source: z.string(),
    }),
  ),
  actions: z.array(
    z.object({
      step: z.string(),
      howTo: z.string(),
      urgency: z.enum(["soon", "normal"]),
    }),
  ),
  replies: z.array(
    z.object({
      scenario: z.string(),
      draftText: z.string(),
    }),
  ),
});

export type AnalysisRow = {
  id: string;
  documentId: string;
  summary: unknown;
  deadlines: unknown;
  actions: unknown;
  replies: unknown;
  model: string;
  inputTokens: number;
  outputTokens: number;
  createdAt: Date;
  document: { type: string };
};

export function toAnalysisDto(row: AnalysisRow): Analysis {
  const content = contentSchema.parse({
    summary: row.summary,
    deadlines: row.deadlines,
    actions: row.actions,
    replies: row.replies,
  });

  return {
    id: row.id,
    documentId: row.documentId,
    documentType: documentTypeSchema.parse(
      row.document.type,
    ) as DocumentType,
    summary: content.summary,
    deadlines: content.deadlines,
    actions: content.actions,
    replies: content.replies,
    model: row.model,
    inputTokens: row.inputTokens,
    outputTokens: row.outputTokens,
    createdAt: row.createdAt.toISOString(),
  };
}
