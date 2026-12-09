import { z } from "zod";
import {
  ApiHttpError,
  apiError,
  apiSuccess,
  createRequestId,
  handleApiError,
} from "@/lib/api";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { enforceRateLimit } from "@/lib/rate-limit";
import { requireUserId } from "@/lib/session";
import { isFutureDay, parseReceivedAtInput } from "@/lib/postparse/dates";
import { recomputeDeadlines } from "@/lib/postparse/deadlines";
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

// Updates the "When did you receive this?" date and recomputes every deadline
// of the document's analyses from it (§5 rule 4).
const patchSchema = z.object({ receivedAt: z.string().nullable() });

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = createRequestId();

  try {
    const userId = await requireUserId(
      "Sign in to update this document.",
      request,
    );
    await enforceRateLimit(request, "documents-update", 30, userId);

    const body = patchSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) {
      throw new ApiHttpError(
        "ANALYSIS_FAILED",
        'Send {"receivedAt":"MM/DD/YYYY"} or {"receivedAt":null}.',
        400,
      );
    }

    let receivedAt: Date | null = null;
    if (body.data.receivedAt !== null) {
      receivedAt = parseReceivedAtInput(body.data.receivedAt);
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

    const { id } = await context.params;
    const document = await db.document.findFirst({
      where: { id, userId },
      select: { id: true },
    });
    if (!document) {
      return apiError(
        "ANALYSIS_FAILED",
        "We couldn't find that document.",
        requestId,
        404,
      );
    }

    const analyses = await db.analysis.findMany({
      where: { documentId: document.id, userId },
      select: { id: true, deadlines: true },
    });
    const now = new Date();

    await db.$transaction([
      db.document.update({
        where: { id: document.id },
        data: { receivedAt },
      }),
      ...analyses.map((analysis) =>
        db.analysis.update({
          where: { id: analysis.id },
          data: {
            deadlines: recomputeDeadlines(
              analysis.deadlines,
              now,
              receivedAt,
            ) as Prisma.InputJsonValue,
          },
        }),
      ),
    ]);

    return apiSuccess(
      {
        documentId: document.id,
        receivedAt: receivedAt?.toISOString() ?? null,
        updatedAnalyses: analyses.length,
      },
      requestId,
    );
  } catch (error) {
    return handleApiError(
      error,
      requestId,
      "documents-update",
      "ANALYSIS_FAILED",
      "We could not update this document. Please try again.",
    );
  }
}

// Deletes the original file first, then the database rows (the analysis and its
// reminders go with the document through cascading deletes). The Usage ledger
// row stays: you do not get a quota back by deleting a document.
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
