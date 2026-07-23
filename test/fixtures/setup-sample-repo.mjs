// Builds a fresh sample fixture repo for a single test run, isolated in an
// OS temp directory rather than a fixed path inside the project. Exports a
// function so each test gets its own repo instead of sharing/mutating one
// on disk across runs.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function git(repoDir, ...args) {
  return execFileSync("git", args, { cwd: repoDir, encoding: "utf8" }).trim();
}

export function createSampleRepo() {
  const repoDir = mkdtempSync(join(tmpdir(), "inspector-sample-repo-"));

  git(repoDir, "init", "-q", "-b", "main");
  git(repoDir, "config", "user.email", "fixture@example.com");
  git(repoDir, "config", "user.name", "Fixture");

  writeFileSync(join(repoDir, "greeting.txt"), "hello\n");
  git(repoDir, "add", "greeting.txt");
  git(repoDir, "commit", "-qm", "fixture: initial");
  const baseSha = git(repoDir, "rev-parse", "HEAD");

  writeFileSync(join(repoDir, "greeting.txt"), "hello world\n");
  git(repoDir, "add", "greeting.txt");
  git(repoDir, "commit", "-qm", "fixture: update greeting");

  return { repoDir, baseSha };
}

// Allow `node test/fixtures/setup-sample-repo.mjs` to still smoke-test the
// fixture builder standalone.
if (import.meta.url === `file://${process.argv[1]}`) {
  const { repoDir, baseSha } = createSampleRepo();
  console.log(`Fixture repo ready at ${repoDir}, base SHA ${baseSha}`);
}
