import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, normalize, sep } from "node:path";

export class StorageNotConfiguredError extends Error {
  constructor() {
    super("Document storage is not configured.");
    this.name = "StorageNotConfiguredError";
  }
}

function uploadRoot() {
  const value = process.env.UPLOAD_DIR?.trim();
  if (!value) throw new StorageNotConfiguredError();
  return normalize(value);
}

function resolvedPath(key: string) {
  const root = uploadRoot();
  const target = normalize(join(root, key));
  if (!target.startsWith(root + sep)) {
    throw new Error("Invalid storage key.");
  }
  return target;
}

export async function storeDocument({
  userId,
  buffer,
  extension,
}: {
  userId: string;
  buffer: Buffer;
  extension: string;
}) {
  const key = `documents/${userId}/${crypto.randomUUID()}.${extension}`;
  const target = resolvedPath(key);
  await mkdir(dirname(target), { recursive: true, mode: 0o700 });
  await writeFile(target, buffer, { mode: 0o600, flag: "wx" });
  return { key };
}

export async function readDocument(key: string) {
  return readFile(resolvedPath(key));
}

export async function deleteDocument(key: string) {
  const target = resolvedPath(key);
  try {
    await rm(target, { force: true });
  } catch {
    // Cleanup is best effort; never mask the original failure.
  }
}
