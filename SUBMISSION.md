# Submission

Fill this in and include it in your final commit.

## What did you investigate first, and why?

After reading the readme, I went through `src/git.ts`, `src/validation.ts`, `src/review.ts`, and `src/mcp-server.ts` first, since the comments in the code called out "SEEDED DEFECT" markers. Those pointed straight at the bugs to fix.

## What did you choose to implement or fix?

- Fixed the command injection bug in `validation.ts` by replacing `exec()` (shell string) with `execFile()` + a tokenizer, so shell metacharacters can't be used to run arbitrary commands.
- Fixed the crash bug in `validation.ts` where a failing command rejected the promise instead of resolving a `failed` result.
- Fixed the MCP schema mismatch in `mcp-server.ts` (handler read `input.repoPath` instead of the declared `input.repositoryPath`).
- Fixed `getChangedFiles` in `git.ts` to resolve the actual default branch (via `origin/HEAD`, falling back to `main`/`master`) instead of hardcoding `"main"`, and to include untracked files.
- Added a pass/fail summary line to the generated report in `review.ts`.
- Documented the MCP server launch/config in `README.md` (previously intentionally omitted).

## What did you intentionally NOT do?

I didn't refactor unrelated code or add new features beyond the seeded defects.

## How did you use an AI coding agent?

Asked Claude Code to first enumerate the seeded defects with file references before touching code, so I could triage and prioritize by severity. Then had it fix them one at a time with rationale, reviewing each diff separately instead.

## Where did you check, correct, or reject an AI suggestion? (at least one, required)

Claude's first fix just try/caught the `exec()` call, still using a shell — injection risk remained. Rejected it and asked for a shell-free fix, which became the `execFile` + `tokenizeCommand` approach.

## Commands used to verify your result

npm run typecheck, npm test

## A blocker you hit, and how you approached it

N/A — the seeded defects were clearly commented, so no significant blockers.

## Known limitations and the next three things you'd do

- Command splitting isn't perfect for all quoting cases, e.g. `echo "a \"b\" c"` won't split correctly.
- Next: add a few more tests and run the full test suite.

## Approximate focused-work start and finish times

- Start: 11:50am, July 23, 2026
- Finish: 1:20pm, July 23, 2026
