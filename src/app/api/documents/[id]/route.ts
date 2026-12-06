import {
  apiError,
  apiSuccess,
  createRequestId,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import {
  StorageNotConfiguredError,
  purgeDocument,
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

// Deletes the original file first, then the database rows (the analysis and its
// reminders go with the document through cascading deletes).
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId(
      "Sign in to delete this document.",
      request,
    );

    const { id } = await context.params;
    const document = await db.document.findFirst({
      where: { id, userId },
      select: { id: true, fileUrl: true },
    });

    if (!document) {
      return apiError(
        "ANALYSIS_FAILED",
        "We couldn't find that document.",
        requestId,
        404,
      );
    }

    await purgeDocument(document.fileUrl);
    await db.document.delete({ where: { id: document.id } });

    return apiSuccess({ deleted: true }, requestId);
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return apiError(
        "ANALYSIS_FAILED",
        "Document storage is not configured, so nothing was deleted.",
        requestId,
        503,
      );
    }
    return handleApiError(
      error,
      requestId,
      "documents-delete",
      "ANALYSIS_FAILED",
      "We could not delete this document. Please try again.",
    );
  }
}
