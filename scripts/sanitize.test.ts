import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { PDFDocument, PDFName } from "pdf-lib";
import {
  MAX_UPLOAD_BYTES,
  sanitizeUpload,
  validateUpload,
} from "../src/lib/postparse/sanitize";
import { ApiHttpError } from "../src/lib/api";

test("validateUpload enforces the mime whitelist and size limit", () => {
  assert.throws(
    () => validateUpload({ size: 10, type: "text/plain" }),
    (error: unknown) =>
      error instanceof ApiHttpError && error.code === "UNSUPPORTED_MEDIA",
  );
  assert.throws(
    () => validateUpload({ size: MAX_UPLOAD_BYTES + 1, type: "image/png" }),
    (error: unknown) =>
      error instanceof ApiHttpError && error.code === "FILE_TOO_LARGE",
  );
  assert.equal(
    validateUpload({ size: 10, type: "image/heif" }),
    "image/heic",
  );
});

test("declared type must match the file's actual bytes", async () => {
  const png = await sharp({
    create: {
      width: 4,
      height: 4,
      channels: 3,
      background: { r: 255, g: 255, b: 255 },
    },
  })
    .png()
    .toBuffer();
  await assert.rejects(
    sanitizeUpload(png, "image/jpeg"),
    (error: unknown) =>
      error instanceof ApiHttpError && error.code === "UNSUPPORTED_MEDIA",
  );
  await assert.rejects(
    sanitizeUpload(Buffer.from("not an image"), "image/png"),
    (error: unknown) =>
      error instanceof ApiHttpError && error.code === "UNSUPPORTED_MEDIA",
  );
});

test("JPEG sanitizing rotates away orientation metadata", async () => {
  const jpeg = await sharp({
    create: {
      width: 8,
      height: 4,
      channels: 3,
      background: { r: 20, g: 120, b: 110 },
    },
  })
    .jpeg()
    .withMetadata({ orientation: 6 })
    .toBuffer();

  const result = await sanitizeUpload(jpeg, "image/jpeg");
  assert.equal(result.mimeType, "image/jpeg");
  assert.equal(result.extension, "jpg");
  const metadata = await sharp(result.buffer).metadata();
  assert.equal(metadata.orientation, undefined);
  assert.equal(metadata.exif, undefined);
});

test("PDF sanitizing clears document metadata", async () => {
  const pdf = await PDFDocument.create();
  pdf.addPage();
  pdf.setTitle("Sensitive title");
  pdf.setAuthor("Sensitive author");
  pdf.setSubject("Sensitive subject");
  pdf.setKeywords(["secret"]);
  const original = Buffer.from(await pdf.save());

  const result = await sanitizeUpload(original, "application/pdf");
  const sanitized = await PDFDocument.load(result.buffer);
  assert.equal(sanitized.getTitle() ?? "", "");
  assert.equal(sanitized.getAuthor() ?? "", "");
  assert.equal(sanitized.getSubject() ?? "", "");
  assert.deepEqual(sanitized.getKeywords() ?? "", "");
  assert.equal(sanitized.catalog.get(PDFName.of("Metadata")), undefined);
});
