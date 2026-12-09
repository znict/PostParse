export type Stage = "uploading" | "reading" | "decoding" | "done";

export type DocumentType =
  "medical_bill" | "parking_ticket" | "tax_notice" | "hoa_letter" | "unknown";

export type Confidence = "low" | "high";
export type Urgency = "soon" | "normal";
export type Plan = "free" | "pro";

export type CodeReference = {
  code: string;
  source: string;
  reference: {
    title: string;
    explanation: string;
    sourceUrl: string;
    jurisdiction?: string;
    verificationHint: string;
  } | null;
};

export type AnalysisSummary = {
  title: string;
  explanation: string;
  source: string;
  amountCents: number | null;
  confidence: Confidence;
  codes: CodeReference[];
};

export type DeadlineBasis = "received_date" | "notice_date" | "estimate_range";

export type AnalysisDeadline = {
  label: string;
  date: string | null;
  daysLeft: number | null;
  derivation: string | null;
  source: string;
  basis: DeadlineBasis | null;
};

export type AnalysisAction = {
  step: string;
  howTo: string;
  urgency: Urgency;
};

export type AnalysisReply = {
  scenario: string;
  draftText: string;
};

export type Analysis = {
  id: string;
  documentId: string;
  documentType: DocumentType;
  receivedAt: string | null;
  summary: AnalysisSummary;
  deadlines: AnalysisDeadline[];
  actions: AnalysisAction[];
  replies: AnalysisReply[];
  model: string;
  inputTokens: number;
  outputTokens: number;
  createdAt: string;
};

export type AnonymousAnalysis = {
  documentType: DocumentType;
  receivedAt: string | null;
  summary: AnalysisSummary;
  deadlines: AnalysisDeadline[];
  actions: AnalysisAction[];
  replies: AnalysisReply[];
  model: string;
  inputTokens: number;
  outputTokens: number;
  createdAt: string;
};

export type UsageSummary = {
  count: number;
  limit: number;
  plan: Plan;
  period: string;
  quotaExceeded: boolean;
  unlimited: boolean;
};

export type HistoryPage = {
  items: Analysis[];
  page: number;
  limit: number;
  total: number;
};

export const API_ERROR_CODES = [
  "UNAUTHENTICATED",
  "INVALID_TOKEN",
  "QUOTA_EXCEEDED",
  "RATE_LIMITED",
  "FILE_TOO_LARGE",
  "UNSUPPORTED_MEDIA",
  "ANALYSIS_FAILED",
  "STRIPE_ERROR",
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
    requestId: string;
  };
};

export type ApiSuccessBody<T> = { data: T };

export type ApiEnvelope<T> = ApiSuccessBody<T> | ApiErrorBody;

export function isApiError<T>(body: ApiEnvelope<T>): body is ApiErrorBody {
  return "error" in body;
}
