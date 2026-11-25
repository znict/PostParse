import { PDFDocument, PDFName } from "pdf-lib";
import sharp from "sharp";
import convert from "heic-convert";
import { ApiHttpError } from "@/lib/api";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/heic",
  "application/pdf",
] as const;

export type AllowedMime = (typeof ALLOWED_MIME_TYPES)[number];

const HEIC_BRANDS = new Set([
  "heic",
  "heix",
  "hevc",
  "hevx",
  "heim",
  "heis",
  "hevm",
  "hevs",
  "mif1",
  "msf1",
]);

export function validateUpload(file: {
  size: number;
  type: string;
}): AllowedMime {
  if (
    !ALLOWED_MIME_TYPES.includes(file.type as AllowedMime) &&
    file.type !== "image/heif"
  ) {
    throw new ApiHttpError(
      "UNSUPPORTED_MEDIA",
      "Choose a JPG, PNG, HEIC, or PDF file.",
    );
  }
  if (file.size === 0) {
    throw new ApiHttpError("UNSUPPORTED_MEDIA", "This file is empty.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ApiHttpError(
      "FILE_TOO_LARGE",
      "Your file is too large. Choose a file under 10 MB.",
    );
  }
  return file.type === "image/heif" ? "image/heic" : (file.type as AllowedMime);
}

function sniffMime(buffer: Buffer): AllowedMime | null {
  if (buffer.length >= 5 && buffer.toString("ascii", 0, 5) === "%PDF-") {
    return "application/pdf";
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer.toString("ascii", 1, 4) === "PNG"
  ) {
    return "image/png";
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    return "image/jpeg";
  }
  if (buffer.length >= 12 && buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12).toLowerCase();
    if (HEIC_BRANDS.has(brand)) return "image/heic";
  }
  return null;
}

function ensureMatch(declared: AllowedMime, detected: AllowedMime | null) {
  if (!detected || detected !== declared) {
    throw new ApiHttpError(
      "UNSUPPORTED_MEDIA",
      "This file does not match its file type. Choose a JPG, PNG, HEIC, or PDF file.",
    );
  }
}

export async function sanitizeUpload(
  buffer: Buffer,
  declared: AllowedMime,
): Promise<{ buffer: Buffer; mimeType: AllowedMime; extension: string }> {
  const detected = sniffMime(buffer);
  ensureMatch(declared, detected);

  let sanitized: Buffer;
  let mimeType: AllowedMime;
  let extension: string;

  if (declared === "application/pdf") {
    try {
      const pdf = await PDFDocument.load(buffer, { updateMetadata: false });
      pdf.catalog.delete(PDFName.of("Metadata"));
      pdf.setTitle("");
      pdf.setAuthor("");
      pdf.setSubject("");
      pdf.setKeywords([]);
      pdf.setCreator("");
      pdf.setCreationDate(new Date(0));
      pdf.setModificationDate(new Date(0));
      sanitized = Buffer.from(await pdf.save());
    } catch {
      throw new ApiHttpError(
        "ANALYSIS_FAILED",
        "This PDF could not be read. Try another copy of the document.",
      );
    }
    mimeType = "application/pdf";
    extension = "pdf";
  } else if (declared === "image/heic") {
    try {
      const jpeg = Buffer.from(
        await convert({ buffer, format: "JPEG", quality: 0.9 }),
      );
      sanitized = await sharp(jpeg)
        .rotate()
        .jpeg({ quality: 88, mozjpeg: true })
        .toBuffer();
    } catch {
      throw new ApiHttpError(
        "ANALYSIS_FAILED",
        "This HEIC image could not be read. Try a JPG copy of the photo.",
      );
    }
    mimeType = "image/jpeg";
    extension = "jpg";
  } else if (declared === "image/png") {
    try {
      sanitized = await sharp(buffer)
        .rotate()
        .png({ compressionLevel: 9 })
        .toBuffer();
    } catch {
      throw new ApiHttpError(
        "ANALYSIS_FAILED",
        "This image could not be read. Try another photo.",
      );
    }
    mimeType = "image/png";
    extension = "png";
  } else {
    try {
      sanitized = await sharp(buffer)
        .rotate()
        .jpeg({ quality: 88, mozjpeg: true })
        .toBuffer();
    } catch {
      throw new ApiHttpError(
        "ANALYSIS_FAILED",
        "This image could not be read. Try another photo.",
      );
    }
    mimeType = "image/jpeg";
    extension = "jpg";
  }

  if (sanitized.byteLength > MAX_UPLOAD_BYTES) {
    throw new ApiHttpError(
      "FILE_TOO_LARGE",
      "Your file is too large after processing. Choose a file under 10 MB.",
    );
  }

  return { buffer: sanitized, mimeType, extension };
}
