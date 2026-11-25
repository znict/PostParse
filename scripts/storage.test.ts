import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  StorageNotConfiguredError,
  deleteDocument,
  storeDocument,
} from "../src/lib/postparse/storage";

test("stored documents round-trip through the private upload directory", async () => {
  const root = await mkdtemp(join(tmpdir(), "postparse-storage-"));
  process.env.UPLOAD_DIR = root;

  try {
    const buffer = Buffer.from("private document bytes");
    const { key } = await storeDocument({
      userId: "user_123",
      buffer,
      extension: "jpg",
    });

    assert.match(key, /^documents\/user_123\/[0-9a-f-]+\.jpg$/);
    assert.deepEqual(await readFile(join(root, key)), buffer);

    await deleteDocument(key);
    await assert.rejects(stat(join(root, key)));
  } finally {
    delete process.env.UPLOAD_DIR;
    await rm(root, { recursive: true, force: true });
  }
});

test("storage rejects keys that escape the upload directory", async () => {
  process.env.UPLOAD_DIR = tmpdir();
  try {
    await assert.rejects(deleteDocument("../outside.jpg"), /Invalid storage key/);
  } finally {
    delete process.env.UPLOAD_DIR;
  }
});

test("storage reports missing configuration", async () => {
  delete process.env.UPLOAD_DIR;
  await assert.rejects(
    storeDocument({ userId: "user_123", buffer: Buffer.from("x"), extension: "png" }),
    StorageNotConfiguredError,
  );
});
