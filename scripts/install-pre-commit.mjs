import { execFileSync } from "node:child_process";
import {
  chmodSync,
  closeSync,
  existsSync,
  openSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";

function git(args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

try {
  const root = git(["rev-parse", "--show-toplevel"]);
  const hooks = git([
    "rev-parse",
    "--path-format=absolute",
    "--git-path",
    "hooks",
  ]);
  const target = resolve(hooks, "pre-commit");
  // Git for Windows may check the tracked shell script out with CRLF endings.
  const source = Buffer.from(
    readFileSync(join(root, ".githooks", "pre-commit"), "utf8").replaceAll(
      "\r\n",
      "\n",
    ),
  );
  if (!existsSync(dirname(target))) throw new Error("Missing hooks directory");
  if (existsSync(target)) {
    if (!readFileSync(target).equals(source)) {
      process.stderr.write(
        "Installation blocked: existing pre-commit hook preserved; manual chaining is required.\n",
      );
      process.exitCode = 1;
    } else {
      chmodSync(target, 0o755);
      process.stdout.write("PostParse pre-commit hook is already installed.\n");
    }
  } else {
    // Exclusive creation also protects hooks created concurrently and dangling links.
    const fd = openSync(target, "wx", 0o755);
    try {
      writeFileSync(fd, source);
    } finally {
      closeSync(fd);
    }
    process.stdout.write(
      "Installed PostParse pre-commit hook without changing Git configuration.\n",
    );
  }
} catch {
  process.stderr.write(
    "Hook installation failed safely; check the repository and hooks directory.\n",
  );
  process.exitCode = 1;
}
