import {
  ApiHttpError,
  apiError,
  apiSuccess,
  createRequestId,
  handleApiError,
} from "@/lib/api";
import { captureEvent } from "@/lib/analytics";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { enforceRateLimit } from "@/lib/rate-limit";
import { toAnalysisDto } from "@/lib/postparse/dto";
import { isFutureDay, parseReceivedAtInput } from "@/lib/postparse/dates";
import {
  LlmNotConfiguredError,
  analyzeDocument,
} from "@/lib/postparse/llm";
import {
  consumeAnalysisQuota,
  refundAnalysisQuota,
} from "@/lib/postparse/quota";
import { sanitizeUpload, validateUpload } from "@/lib/postparse/sanitize";
import {
  StorageNotConfiguredError,
  deleteDocument,
  storeDocument,
} from "@/lib/postparse/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const requestId = createRequestId();
  const started = Date.now();

  try {
    const userId = await requireUserId(
      "Sign in to analyze a document.",
      request,
    );

    await enforceRateLimit(request, "analyze", 10);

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
    const sanitized = await sanitizeUpload(original, declared);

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

    const quota = await consumeAnalysisQuota(userId);
    let stored: { key: string } | null = null;
    let documentId: string | null = null;

    try {
      stored = await storeDocument({
        userId,
        buffer: sanitized.buffer,
        extension: sanitized.extension,
      });

      const result = await analyzeDocument({
        buffer: sanitized.buffer,
        mimeType: sanitized.mimeType,
        receivedAt,
      });

      const document = await db.document.create({
        data: {
          userId,
          type: result.documentType,
          fileUrl: stored.key,
          mimeType: sanitized.mimeType,
          sizeBytes: sanitized.buffer.byteLength,
          receivedAt,
        },
      });
      documentId = document.id;

      const saved = await db.analysis.create({
        data: {
          documentId: document.id,
          userId,
          summary: result.summary,
          deadlines: result.deadlines,
          actions: result.actions,
          replies: result.replies,
          model: result.model,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
        },
        include: {
          document: { select: { type: true, receivedAt: true } },
        },
      });

      await captureEvent(userId, "scan_completed", {
        documentType: result.documentType,
        plan: quota.plan,
        deadlines: result.deadlines.length,
        durationMs: Date.now() - started,
      });

      return apiSuccess(toAnalysisDto(saved), requestId, 201);
    } catch (error) {
      await refundAnalysisQuota(userId, quota.period);
      if (documentId) {
        await db.document.delete({ where: { id: documentId } }).catch(() => undefined);
      }
      if (stored) await deleteDocument(stored.key);
      throw error;
    }
  } catch (error) {
    if (error instanceof LlmNotConfiguredError) {
      return apiError(
        "ANALYSIS_FAILED",
        "Analysis is temporarily unavailable because the provider is not configured.",
        requestId,
        503,
      );
    }
    if (error instanceof StorageNotConfiguredError) {
      return apiError(
        "ANALYSIS_FAILED",
        "Document storage is not configured, so nothing was saved.",
        requestId,
        503,
      );
    }
    return handleApiError(
      error,
      requestId,
      "analyze",
      "ANALYSIS_FAILED",
      "We could not analyze this document. Try a clearer photo or PDF.",
    );
  }
}
