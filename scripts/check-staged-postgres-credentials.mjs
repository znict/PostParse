import { execFileSync } from "node:child_process";

// Fail closed on Git errors or oversized blobs; never forward Git stderr or data.
function git(args) {
  return execFileSync("git", args, {
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 256 * 1024 * 1024,
  });
}

function containsCredentials(blob) {
  // Preserve byte values, including binary files; also recognize UTF-16 ASCII URLs.
  const text = blob.toString("latin1").replaceAll("\0", "");
  const urls = text.matchAll(/postgres(?:ql)?:\/\/[^\s<>"'`]+/gi);
  for (const [url] of urls) {
    const remainder = url.slice(url.indexOf("://") + 3);
    const authority = remainder.split(/[/?#]/, 1)[0];
    // A username alone is still an embedded credential. Empty userinfo is safe.
    if (authority.indexOf("@") > 0) return true;
    const query = remainder.indexOf("?");
    if (query !== -1) {
      const params = new URLSearchParams(
        remainder.slice(query + 1).split("#", 1)[0],
      );
      for (const [key, value] of params) {
        if (/^(?:user|username|password)$/i.test(key) && value.length > 0)
          return true;
      }
    }
  }
  return false;
}

try {
  // The complete index, not just the diff: unchanged tracked blobs count too.
  // NUL framing avoids interpreting spaces, tabs, newlines, or option-like names.
  const entries = git(["ls-files", "--stage", "-z"])
    .toString("utf8")
    .split("\0");
  const scanned = new Set();
  let blocked = false;
  for (const entry of entries) {
    if (!entry) continue;
    const match = /^(\d+) ([0-9a-f]+) (\d)\t/.exec(entry);
    if (!match || match[3] !== "0") throw new Error("Unresolved index");
    const [, mode, oid] = match;
    if (mode === "160000") continue; // Gitlinks reference commits, not staged blobs.
    if (scanned.has(oid)) continue;
    scanned.add(oid);
    if (containsCredentials(git(["cat-file", "blob", oid]))) blocked = true;
  }
  if (blocked) {
    process.stderr.write(
      "Commit blocked: PostgreSQL credentials found in staged content. Remove them from the index before committing.\n",
    );
    process.exitCode = 1;
  }
} catch {
  process.stderr.write(
    "Commit blocked: staged credential scan could not complete safely.\n",
  );
  process.exitCode = 1;
}
