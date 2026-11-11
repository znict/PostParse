import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const scripts = dirname(fileURLToPath(import.meta.url));
const guard = join(scripts, "check-staged-postgres-credentials.mjs");
const installer = join(scripts, "install-pre-commit.mjs");
const hook = resolve(scripts, "../.githooks/pre-commit");
// Construct synthetic fixtures so this test file can itself pass the guard.
const url = (body, scheme = "postgresql") => `${scheme}://${body}`;
const secret = url("fixture_user:fixture_password@localhost/test");

function repo(t) {
  const cwd = mkdtempSync(join(tmpdir(), "postparse-guard-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = {
    ...process.env,
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: process.platform === "win32" ? "NUL" : "/dev/null",
  };
  for (const key of Object.keys(env)) {
    if (
      /^GIT_(?:DIR|WORK_TREE|INDEX_FILE|COMMON_DIR|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|CONFIG_COUNT|CONFIG_KEY_.*|CONFIG_VALUE_.*)$/.test(
        key,
      )
    )
      delete env[key];
  }
  const run = (command, args) =>
    spawnSync(command, args, { cwd, env, encoding: "utf8" });
  const git = (...args) => {
    const result = run("git", args);
    assert.equal(result.status, 0, "fixture Git operation succeeded");
    return result.stdout.trim();
  };
  git("init", "--quiet");
  const write = (name, content) => writeFileSync(join(cwd, name), content);
  const stage = (name, content) => {
    write(name, content);
    git("add", "--", name);
  };
  const scan = (expected) => {
    const result = run(process.execPath, [guard]);
    assert.equal(result.status, expected, "expected guard exit code");
    assert.equal(result.stdout, "");
    assert.ok(
      !result.stderr.includes("fixture_user") &&
        !result.stderr.includes("fixture_password"),
      "diagnostics redact credentials",
    );
    return result;
  };
  return { cwd, run, git, write, stage, scan };
}

test("blocks embedded credential variants without disclosing contents", (t) => {
  const r = repo(t);
  const cases = [
    secret,
    url("fixture_user:fixture_password@localhost/db", "postgres"),
    url("fixture_user@localhost/db"),
    url(":fixture_password@localhost/db"),
    url("fixture_user:@localhost/db"),
    url("fixture%5Fuser:fixture%40password@localhost/db"),
    url("fixture_user:fixture_password@[::1]:5432/db", "POSTGRESQL"),
    url("localhost/db?user=fixture_user"),
    url("localhost/db?username=fixture_user"),
    url("localhost/db?password=fixture_password"),
    url("localhost/db?%70assword=fixture_password"),
    Buffer.from(`binary\0${secret}\0`, "utf8"),
    Buffer.from(secret, "utf16le"),
  ];
  for (const value of cases) {
    r.stage("fixture.bin", value);
    r.scan(1);
  }
});

test("allows credential-free URLs and empty index", (t) => {
  const r = repo(t);
  r.scan(0);
  r.stage(
    "safe.txt",
    [
      url("localhost/db"),
      url("localhost/db?sslmode=require"),
      url("localhost/db?password="),
      "user=local",
    ].join("\n"),
  );
  r.scan(0);
});

test("reads staged contents rather than unstaged or untracked files", (t) => {
  const r = repo(t);
  r.stage("partial.txt", secret);
  r.write("partial.txt", "clean working copy");
  r.scan(1);
  r.stage("partial.txt", "clean index");
  r.write("partial.txt", secret);
  r.write("untracked.txt", secret);
  r.scan(0);
});

test("handles spaced names, renames, and staged deletions", (t) => {
  const r = repo(t);
  r.stage("file with spaces.txt", secret);
  r.scan(1);
  r.git("mv", "--", "file with spaces.txt", "renamed file.txt");
  r.scan(1);
  r.git("rm", "--cached", "--", "renamed file.txt");
  r.scan(0);
});

test("scans every blob in a restored index alongside newly staged files", (t) => {
  const r = repo(t);
  r.stage("existing.txt", secret);
  const tree = r.git("write-tree");
  // Restore an existing tree without creating commits or invoking commit hooks.
  r.git("read-tree", "--empty");
  r.git("read-tree", tree);
  r.stage("new.txt", "safe");
  r.scan(1);
});

test("fails closed outside a repository", (t) => {
  const r = repo(t);
  rmSync(join(r.cwd, ".git"), { recursive: true });
  r.scan(1);
});

test("installs executable hook, runs guard, and preserves existing hooks", (t) => {
  const r = repo(t);
  mkdirSync(join(r.cwd, "scripts"));
  mkdirSync(join(r.cwd, ".githooks"));
  copyFileSync(
    guard,
    join(r.cwd, "scripts/check-staged-postgres-credentials.mjs"),
  );
  copyFileSync(hook, join(r.cwd, ".githooks/pre-commit"));
  const config = readFileSync(join(r.cwd, ".git/config"));
  const install = () => r.run(process.execPath, [installer]);
  assert.equal(install().status, 0);
  assert.equal(install().status, 0);
  r.stage("file.txt", secret);
  assert.equal(r.run("git", ["hook", "run", "pre-commit"]).status, 1);
  r.stage("file.txt", "safe");
  assert.equal(r.run("git", ["hook", "run", "pre-commit"]).status, 0);
  const installed = join(r.cwd, ".git/hooks/pre-commit");
  assert.ok(existsSync(installed));
  writeFileSync(installed, "#!/bin/sh\nexit 23\n");
  const original = readFileSync(installed);
  assert.equal(install().status, 1);
  assert.deepEqual(readFileSync(installed), original);
  assert.deepEqual(readFileSync(join(r.cwd, ".git/config")), config);
});
