import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createSampleRepo } from "./fixtures/setup-sample-repo.mjs";

// SEEDED DEFECT #7 (testing gap): this only exercises the happy path (repo
// path with no spaces, base ref that exists, no failing validation
// commands) and relies on the developer's current working directory
// (`test/fixtures/sample-repo`, resolved relative to wherever `vitest` is
// invoked from, and regenerated in place rather than copied into a fresh
// isolated temp dir per run) instead of true test isolation. Run this suite
// from a different working directory and it breaks — it proves nothing
// about the CLI argument-parsing, base-ref, or error-handling bugs.
//
// FIX: each test now builds its own fixture repo in a fresh temp dir via
// `createSampleRepo()` and runs the CLI with absolute paths from an
// isolated temp working directory, so nothing depends on `process.cwd()`
// or a fixture shared/mutated across runs. Also added coverage for a
// missing --repo, an invalid --base-ref, and an unknown command.
const packageRoot = join(__dirname, "..");

function runCli(args: string[], cwd: string) {
  return execFileSync("npx", ["tsx", join(packageRoot, "src/cli.ts"), ...args], {
    cwd,
    encoding: "utf8",
  });
}

let workDir: string;

afterEach(() => {
  if (workDir) rmSync(workDir, { recursive: true, force: true });
});

describe("inspector CLI", () => {
  it("writes a review report for a freshly built fixture repo", () => {
    const { repoDir, baseSha } = createSampleRepo();
    workDir = mkdtempSync(join(tmpdir(), "inspector-cli-run-"));

    runCli(["review", "--repo", repoDir, "--base-ref", baseSha], workDir);

    const reportPath = join(workDir, "review-report.md");
    expect(existsSync(reportPath)).toBe(true);
    expect(readFileSync(reportPath, "utf8")).toContain("greeting.txt");
  });

  it("fails with a clear error when --repo is missing", () => {
    workDir = mkdtempSync(join(tmpdir(), "inspector-cli-run-"));

    expect(() => runCli(["review", "--base-ref", "main"], workDir)).toThrowError(
      /Missing required --repo/,
    );
  });

  it("fails when --base-ref does not exist in the repo", () => {
    const { repoDir } = createSampleRepo();
    workDir = mkdtempSync(join(tmpdir(), "inspector-cli-run-"));

    expect(() =>
      runCli(["review", "--repo", repoDir, "--base-ref", "does-not-exist"], workDir),
    ).toThrow();
  });

  it("rejects an unknown command", () => {
    workDir = mkdtempSync(join(tmpdir(), "inspector-cli-run-"));

    expect(() => runCli(["bogus"], workDir)).toThrowError(/Unknown command/);
  });
});
