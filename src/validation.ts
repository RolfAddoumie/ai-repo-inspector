// Runs candidate/repo-configured validation commands (lint, tests, build, ...).
import { execFile } from "node:child_process";

export type ValidationResult = {
  command: string;
  status: "passed" | "failed";
  output: string;
};
/**
 * *
 * SEEDED DEFECT #3 (unsafe command execution): this uses `exec()` with a
 * plain string, which runs through a shell. A command containing shell
 * metacharacters (`;`, `&&`, `|`, backticks, `$()`) can execute arbitrary
 * additional commands. This should use `execFile`/`spawn` with an argv
 * array so arguments are never shell-interpreted.
 *
 * SEEDED DEFECT #5 (error handling): a validation command that fails (or
 * whose shell rejects it, e.g. "command not found") rejects the returned
 * promise instead of resolving with a structured `failed` result — an
 * uncaught rejection here crashes the whole report generation instead of
 * recording one failed check.
 * Runs a single validation command and returns its result.
 */

/**
 * splits a command strings into parts in a list, then removes any quotations. 
 * It then runs the command in execFile rather than exec (doesn't interpret && for example), removes vulnerabilities
 */

function tokenizeCommand(command: string): string[] {
  const tokens = command.match(/"[^"]*"|'[^']*'|\S+/g) ?? [];
  return tokens.map((token) =>
    (token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))
      ? token.slice(1, -1)
      : token,
  );
}

export function runValidationCommand(command: string, cwd: string): Promise<ValidationResult> {
  return new Promise((resolve) => {
    const [file, ...args] = tokenizeCommand(command);
    if (!file) {
      resolve({ command, status: "failed", output: "empty command" });
      return;
    }

    execFile(file, args, { cwd }, (error, stdout, stderr) => {
      if (error) {
        resolve({ command, status: "failed", output: stderr || error.message });
        return;
      }
      resolve({ command, status: "passed", output: stdout || stderr });
    });
  });
}

export async function runValidationCommands(
  commands: string[],
  cwd: string,
): Promise<ValidationResult[]> {
  const results: ValidationResult[] = [];
  for (const command of commands) {
    results.push(await runValidationCommand(command, cwd));
  }
  return results;
}
