import {
  ApiHttpError,
  apiError,
  apiSuccess,
  createRequestId,
  getClientIp,
  handleApiError,
} from "@/lib/api";
import {
  anonymousIpHash,
  consumeAnonymousQuota,
  refundAnonymousQuota,
} from "@/lib/postparse/anonymous";
import type { AnonymousAnalysis } from "@/lib/postparse/contracts";
import { isFutureDay, parseReceivedAtInput } from "@/lib/postparse/dates";
import { toAnalysisContentDto } from "@/lib/postparse/dto";
import { LlmNotConfiguredError, analyzeDocument } from "@/lib/postparse/llm";
import { sanitizeUpload, validateUpload } from "@/lib/postparse/sanitize";
import { TurnstileNotConfiguredError, verifyTurnstile } from "@/lib/turnstile";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    await enforceRateLimit(request, "analyze-anonymous", 10);

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new ApiHttpError(
        "UNSUPPORTED_MEDIA",
        "Send the document as a multipart form field named file.",
      );
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
      throw new ApiHttpError(
        "UNSUPPORTED_MEDIA",
        "Choose a JPG, PNG, HEIC, or PDF file.",
      );
    }

    const declared = validateUpload({ size: file.size, type: file.type });
    const original = Buffer.from(await file.arrayBuffer());

    const turnstileToken = form.get("turnstileToken");
    await verifyTurnstile(
      typeof turnstileToken === "string" ? turnstileToken : "",
      getClientIp(request),
    );

    const receivedAtField = form.get("receivedAt");
    let receivedAt: Date | null = null;
    if (typeof receivedAtField === "string" && receivedAtField.trim()) {
      receivedAt = parseReceivedAtInput(receivedAtField);
      if (!receivedAt) {
        throw new ApiHttpError(
          "ANALYSIS_FAILED",
          "Enter the date you received this document as MM/DD/YYYY.",
          400,
        );
      }
      if (isFutureDay(receivedAt)) {
        throw new ApiHttpError(
          "ANALYSIS_FAILED",
          "The date you received this document cannot be in the future.",
          400,
        );
      }
    }

    const sanitized = await sanitizeUpload(original, declared);

    const ipHash = anonymousIpHash(getClientIp(request));
    const period = await consumeAnonymousQuota(ipHash);

    let result;
    try {
      result = await analyzeDocument({
        buffer: sanitized.buffer,
        mimeType: sanitized.mimeType,
        receivedAt,
        modelOverride: process.env.LLM_MODEL_ANON ?? null,
      });
    } catch (error) {
      await refundAnonymousQuota(ipHash, period);
      throw error;
    }

    const content = toAnalysisContentDto(result);
    const data: AnonymousAnalysis = {
      documentType: result.documentType,
      receivedAt: receivedAt?.toISOString() ?? null,
      ...content,
      model: result.model,
      inputTokens: result.inputTokens,
      outputTokens: result.outputTokens,
      createdAt: new Date().toISOString(),
    };

    return apiSuccess(data, requestId, 201);
  } catch (error) {
    if (error instanceof TurnstileNotConfiguredError) {
      return apiError(
        "ANALYSIS_FAILED",
        "Free analysis without an account is temporarily unavailable.",
        requestId,
        503,
      );
    }
    if (error instanceof LlmNotConfiguredError) {
      return apiError(
        "ANALYSIS_FAILED",
        "Analysis is temporarily unavailable because the provider is not configured.",
        requestId,
        503,
      );
    }
    return handleApiError(
      error,
      requestId,
      "analyze:anonymous",
      "ANALYSIS_FAILED",
      "We could not analyze this document. Try a clearer photo or PDF.",
    );
  }
}
