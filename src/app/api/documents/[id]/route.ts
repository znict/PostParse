import { apiError, createRequestId, handleApiError } from "@/lib/api";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import {
  StorageNotConfiguredError,
  readDocument,
} from "@/lib/postparse/storage";

export const runtime = "nodejs";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/heic": "heic",
  "application/pdf": "pdf",
};

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId(
      "Sign in to view this document.",
      request,
    );

    const { id } = await context.params;
    const document = await db.document.findFirst({
      where: { id, userId },
      select: { fileUrl: true, mimeType: true },
    });

    if (!document) {
      return apiError(
        "ANALYSIS_FAILED",
        "We couldn't find that document.",
        requestId,
        404,
      );
    }

    let file: Buffer;
    try {
      file = await readDocument(document.fileUrl);
    } catch (error) {
      if (error instanceof StorageNotConfiguredError) throw error;
      return apiError(
        "ANALYSIS_FAILED",
        "The original document is no longer available.",
        requestId,
        404,
      );
    }

    const extension = EXTENSIONS[document.mimeType] ?? "bin";
    return new Response(new Uint8Array(file), {
      status: 200,
      headers: {
        "cache-control": "no-store",
        "content-type": document.mimeType,
        "content-length": String(file.byteLength),
        "content-disposition": `inline; filename="postparse-document.${extension}"`,
        "x-request-id": requestId,
      },
    });
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return apiError(
        "ANALYSIS_FAILED",
        "Document storage is not configured, so nothing can be served.",
        requestId,
        503,
      );
    }
    return handleApiError(
      error,
      requestId,
      "documents",
      "ANALYSIS_FAILED",
      "We could not load this document. Please try again.",
    );
  }
}
