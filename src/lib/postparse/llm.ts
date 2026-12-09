import { z } from "zod";
import type {
  AnalysisAction,
  AnalysisSummary,
  AnalysisReply,
  DocumentType,
} from "@/lib/postparse/contracts";
import { normalizeCodes } from "@/lib/postparse/codes";
import {
  buildDeadline,
  medicalAppealDeadline,
  type RawDeadline,
  type StoredDeadline,
} from "@/lib/postparse/deadlines";

export class LlmNotConfiguredError extends Error {
  constructor() {
    super("The analysis provider is not configured.");
    this.name = "LlmNotConfiguredError";
  }
}

export class LlmAnalysisError extends Error {
  constructor(message = "The document could not be analyzed.") {
    super(message);
    this.name = "LlmAnalysisError";
  }
}

const usDate = z
  .string()
  .regex(
    /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/,
    "Use MM/DD/YYYY",
  )
  .nullable();

const rawSchema = z.object({
  documentType: z.enum([
    "medical_bill",
    "parking_ticket",
    "tax_notice",
    "hoa_letter",
    "unknown",
  ]),
  summary: z.object({
    title: z.string().trim().min(1).max(160),
    explanation: z.string().trim().min(1).max(2000),
    source: z.string().trim().min(1).max(600),
    amountCents: z.number().int().min(0).max(100_000_000).nullable(),
    confidence: z.enum(["low", "high"]),
  }),
  deadlines: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(160),
        date: usDate,
        noticeDate: usDate,
        referenceDays: z.number().int().min(1).max(3650).nullable(),
        windowBasis: z
          .enum(["receipt_date", "printed_notice_date"])
          .nullish(),
        source: z.string().trim().min(1).max(600),
      }),
    )
    .max(10),
  actions: z
    .array(
      z.object({
        step: z.string().trim().min(1).max(160),
        howTo: z.string().trim().min(1).max(600),
        urgency: z.enum(["soon", "normal"]),
      }),
    )
    .max(10),
  replies: z
    .array(
      z.object({
        scenario: z.string().trim().min(1).max(160),
        draftText: z.string().trim().min(1).max(2000),
      }),
    )
    .max(5),
  codes: z
    .array(
      z.object({
        code: z.string().trim().min(1).max(32),
        source: z.string().trim().min(1).max(400),
      }),
    )
    .max(20),
});

type RawAnalysis = z.infer<typeof rawSchema>;

export type AnalysisContent = {
  documentType: DocumentType;
  summary: AnalysisSummary;
  deadlines: StoredDeadline[];
  actions: AnalysisAction[];
  replies: AnalysisReply[];
  model: string;
  inputTokens: number;
  outputTokens: number;
};

const systemPrompt = `You extract facts from one US consumer bill or letter.
Return one JSON object and nothing else. Use this exact shape:
{
  "documentType": "medical_bill" | "parking_ticket" | "tax_notice" | "hoa_letter" | "unknown",
  "summary": {
    "title": "short plain-English title",
    "explanation": "plain-English explanation, second person, short sentences",
    "source": "short verbatim quote from the document",
    "amountCents": 12999 or null,
    "confidence": "low" | "high"
  },
  "deadlines": [{
    "label": "what is due",
    "date": "MM/DD/YYYY" or null,
    "noticeDate": "MM/DD/YYYY" or null,
    "referenceDays": 30 or null,
    "windowBasis": "receipt_date" | "printed_notice_date" | null,
    "source": "verbatim quote that supports the dates"
  }],
  "actions": [{"step": "...", "howTo": "...", "urgency": "soon" | "normal"}],
  "replies": [{"scenario": "...", "draftText": "..."}],
  "codes": [{"code": "exact code printed in the document", "source": "verbatim quote"}]
}

Rules:
- Use only text visible in the document. Never invent a date, amount, code, statute, or deadline.
- "source" must be a short verbatim quote from the document.
- amountCents is an integer number of US cents. Use null when no amount is stated.
- Dates use MM/DD/YYYY. Use null when a date is not clearly printed.
- noticeDate is the date printed on the letter. referenceDays is only the number of days the document itself states, such as "within 30 days".
- windowBasis is "receipt_date" only when the document says the window counts from the date you received it; use "printed_notice_date" when it counts from the date on the letter; use null when the document states no window.
- codes must be printed in the document, such as a CARC denial code, IRS notice code, or parking violation code.
- Use "low" confidence when any key fact is missing or unclear.
- Replies are drafts. They must ask or respond without claiming facts that are not in the document.
- If the document cannot be read, return "unknown", low confidence, null amount, and empty arrays.`;

type ContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } }
  | { type: "file"; file: { filename: string; file_data: string } };

type ProviderResponse = {
  model?: string;
  choices?: { message?: { content?: string | null } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
};

function extractJson(content: string) {
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start === -1 || end <= start) throw new LlmAnalysisError();
  return JSON.parse(content.slice(start, end + 1)) as unknown;
}

async function callProvider(
  buffer: Buffer,
  mimeType: string,
  attempt: number,
  modelOverride: string | null,
): Promise<{ raw: RawAnalysis; model: string; inputTokens: number; outputTokens: number }> {
  const apiKey = process.env.LLM_API_KEY?.trim();
  if (!apiKey) throw new LlmNotConfiguredError();

  const baseUrl = (process.env.LLM_BASE_URL?.trim() || "https://api.openai.com/v1").replace(
    /\/$/,
    "",
  );
  const model =
    modelOverride?.trim() || process.env.LLM_MODEL?.trim() || "gpt-4o-mini";
  const dataUrl = `data:${mimeType};base64,${buffer.toString("base64")}`;

  const media: ContentPart =
    mimeType === "application/pdf"
      ? { type: "file", file: { filename: "document.pdf", file_data: dataUrl } }
      : { type: "image_url", image_url: { url: dataUrl } };

  const instruction =
    attempt === 1
      ? "Read this document and return the JSON object."
      : "Read this document and return only the JSON object. Every key is required. Dates use MM/DD/YYYY or null. amountCents is an integer or null.";

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: 3500,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [{ type: "text", text: instruction }, media],
          },
        ],
      }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new LlmAnalysisError("The analysis provider did not respond.");
  }

  if (!response.ok) {
    throw new LlmAnalysisError(
      response.status === 401 || response.status === 403
        ? "The analysis provider rejected its credentials."
        : "The analysis provider could not process this document.",
    );
  }

  let payload: ProviderResponse;
  try {
    payload = (await response.json()) as ProviderResponse;
  } catch {
    throw new LlmAnalysisError("The analysis provider returned an unreadable response.");
  }

  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new LlmAnalysisError();

  const parsed = rawSchema.safeParse(extractJson(content));
  if (!parsed.success) throw new LlmAnalysisError();

  return {
    raw: parsed.data,
    model: payload.model || model,
    inputTokens: payload.usage?.prompt_tokens ?? 0,
    outputTokens: payload.usage?.completion_tokens ?? 0,
  };
}

export async function analyzeDocument({
  buffer,
  mimeType,
  receivedAt = null,
  modelOverride = null,
}: {
  buffer: Buffer;
  mimeType: string;
  receivedAt?: Date | null;
  modelOverride?: string | null;
}): Promise<AnalysisContent> {
  const now = new Date();
  let lastError: unknown;

  for (const attempt of [1, 2]) {
    try {
      const result = await callProvider(buffer, mimeType, attempt, modelOverride);
      const documentType = result.raw.documentType;
      const codes = normalizeCodes(documentType, result.raw.codes);

      const rawDeadlines: RawDeadline[] = result.raw.deadlines.map(
        (deadline) => ({
          ...deadline,
          windowBasis: deadline.windowBasis ?? null,
        }),
      );
      const deadlines: StoredDeadline[] = rawDeadlines.map((raw) => ({
        ...buildDeadline(raw, now, receivedAt),
        raw,
      }));

      const appeal = medicalAppealDeadline({
        documentType,
        codes,
        deadlines: rawDeadlines,
        now,
        receivedAt,
      });
      if (appeal) deadlines.push(appeal);

      return {
        documentType,
        summary: {
          title: result.raw.summary.title,
          explanation: result.raw.summary.explanation,
          source: result.raw.summary.source,
          amountCents: result.raw.summary.amountCents,
          confidence: result.raw.summary.confidence,
          codes,
        },
        deadlines,
        actions: result.raw.actions,
        replies: result.raw.replies,
        model: result.model,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
      };
    } catch (error) {
      lastError = error;
      if (error instanceof LlmNotConfiguredError) throw error;
    }
  }

  throw lastError instanceof LlmAnalysisError
    ? lastError
    : new LlmAnalysisError();
}
