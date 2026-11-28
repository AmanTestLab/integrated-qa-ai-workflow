---
name: qa-heal
description: Diagnose and repair failing SecureBank Playwright tests after a run, using the HTML report, JUnit file, traces and error-context.md. Classifies each failure (locator, data, timing, environment, app defect, unclear), applies the smallest justified fix, re-runs only the failing tests, and writes a heal report under doc/. When every failure is fixed and the final run is green, commits the fixes on a branch and opens a pull request. Use when tests fail in a run or in CI, or when asked to heal, repair or triage failing tests. Not for generating new tests (use qa-generate-test).
---

# qa-heal

Take tests that already exist and are failing, find out why, and either fix the test or report a defect. The goal is a green suite that still means something: a healed test must keep checking the same behavior.

## Inputs

1. The failing tests: from the user, from the last run output, or from `e2e/test-results/junit.xml` and `e2e/playwright-report/index.html`. If none is given, run `npx playwright test` from `e2e/` (or only the suite the user names) and use that result.
2. Evidence per failure, in `e2e/test-results/<test-folder>/`: `error-context.md` (error and page snapshot), `trace.zip` (`npx playwright show-trace`), screenshot, video.
3. The standard to heal toward: `doc/securebank-test-scenarios.md` (expected result for the scenario ID), `e2e/README.md`, `CLAUDE.md`, and the `playwright-best-practices` skill.
4. The code layers: `e2e/pages/`, `e2e/fixtures/`, `e2e/testData/`, `e2e/utils/`, `e2e/api/`.

## Procedure

1. **Collect failures.** List each failed test with its scenario ID, file and error. Separate `@defect-check` tests: one that fails with `test.fail` unexpectedly passing means the defect may be fixed, which is a finding, not a failure to heal.
2. **Re-run each failure once, alone** (`npx playwright test --grep "<ID>"`). A test that passes alone and fails in the suite points to shared state or ordering. Record this.
3. **Read the evidence** before deciding: the error line, the page snapshot, and the trace when the snapshot is not enough. Compare what the page shows with the scenario's expected result.
4. **Classify** each failure:

| Category | Evidence | Action |
|---|---|---|
| Locator or page-object drift | Element missing, renamed `data-testid`, role or label changed | Update the locator in `pages/`. Keep the assertion. |
| Timing | Passes alone or on retry; assertion fires before the state settles | Use a web-first assertion or `expect.poll` on the real condition. No fixed waits. |
| Test data | Seed value, message or date differs from `testData/` | Correct `testData/` after checking the live app and the exploration report. |
| Shared state | Passes alone, fails in suite; depends on an earlier test | Make the test start from a fresh session or reset. Do not add ordering. |
| Environment | Setup project failed, network or site unreachable, auth file stale | Fix setup (for example re-run `auth/auth.setup.ts`). Do not edit the test. |
| App defect | The app clearly contradicts the scenario's expected result | Do not change the expectation. Report it as a defect candidate (see below). |
| Unclear | Evidence does not settle app vs test | Stop for this test and ask a human. |

5. **Apply the smallest fix** that the evidence supports, in the layer that owns it: locators in `pages/`, data in `testData/`, helpers in `utils/`, logic in the spec only when nothing else fits.
6. **Check statically** from `e2e/`: `npm run typecheck` and `npx eslint <changed files>`.
7. **Re-run only the healed tests** with `--grep`. Then run the whole feature folder once.
8. **Loop** at most 3 attempts per test. Each attempt must change something specific and be justified by new evidence. Stop earlier on "Unclear" or "Environment".
9. **Write the heal report** to `doc/securebank-heal-YYYY-MM-DD-HHMM.md` (new file per run).
10. **Commit and open a pull request** (Step 10 below), only when the gate in that step holds.

## Step 10: commit and open a pull request (only when the failures are fixed and the run is green)

Run this step only when all of these hold:

- Every test that failed in this run is healed and passes on its re-run.
- The final feature-folder run has no failures. Tests that pass through `test.fail` count as passing.
- Typecheck and lint are clean for the changed files.
- No test is in "Needs a human" or "Still failing".

If any of these fails, do not commit or open a PR. Say so in the heal report and the final message.

1. **Scope the change.** Run `git status --short` from the repository root. Stage only the files this run changed: the healed spec files, the page classes, `testData/`, `utils/` or `api/` files the fixes touched, and the heal report. Do not stage changes that were already in the working tree before this run. If you cannot tell whether a file belongs to this run, leave it unstaged and list it in the report.
2. **Branch.** If the current branch is `main`, create one named `fix/<area>-heal` (for example `fix/login-heal`). If the branch is already a feature branch, use it. Never commit to `main`.
3. **Commit.** Use the subject `fix(e2e): heal <area> tests` and a body that lists the healed scenario IDs and the category of each fix. End the message with this line:
   `Generated by the qa-heal skill.`
4. **Push.** Run `git push -u origin <branch>`. If the push fails, report the error and stop. Never force-push.
5. **Open the PR.** Run `gh pr create --base main --head <branch>` with the title `fix(e2e): heal <area> tests (<IDs>)`. If `.github/PULL_REQUEST_TEMPLATE.md` or a `.github/PULL_REQUEST_TEMPLATE/` folder exists, structure the body from it. Otherwise use these sections, copied from the heal report:
   - **Healed:** each ID, its category, and the file changed.
   - **Why the checks are still equivalent:** one line per fix.
   - **Final run:** passed, failed and `test.fail` counts from the actual output.
   - **Defect candidates:** IDs that now carry `@defect-check`, for human confirmation.

   End the body with this line:
   `Generated by the qa-heal skill.`

   Pass the body with a heredoc. If `gh` is not authenticated, use the GitHub MCP `create_pull_request` tool with the same content.
6. **Stop after the PR.** Do not merge it or close it.
7. **Final message.** Report the PR URL, the branch name, and the list of committed files. Also list any files left unstaged.

## Hard rules

- Never weaken an assertion, widen a matcher, remove a check, add `test.skip`, add `retries`, or add a fixed wait to turn a test green.
- Never change a scenario's expected result to match what the app does. A real mismatch is a defect candidate.
- For an app defect: keep the correct expectation, tag the test `@defect-check`, wrap the assertion in `test.fail(true, '<ID>: <what is wrong>')`, and list it in the report as needing human confirmation. Do not edit `doc/` scenarios; propose the status change to `Defect candidate` in the report.
- Do not change tests that pass. Do not refactor beyond the fix.
- No real credentials; use only `testData/users.ts`.
- Commit and push only in Step 10, and only when the gate there holds. Never commit to `main`, never force-push, and never merge the pull request. Otherwise leave the changes uncommitted for a human to review. If running in CI, open the pull request from the feature branch, never push to `main`.

## Heal report format

```markdown
# SecureBank - Heal Report
- Generated: <date time>
- Trigger: <run / CI job / user request>
- Result: <healed N, defect candidates N, needs human N, still failing N>

## Summary table
| ID | File | Category | Action | Result after re-run |

## Fixes
### <ID>
- Error: <exact message>
- Evidence: <what the snapshot or trace showed>
- Change: <file and what changed>
- Why the check is still equivalent: <one line>

## Defect candidates (need human confirmation)
## Needs a human (unclear or environment)
## Final run: <passed/failed/test.fail counts from the actual output>
```

Report only what the runs showed. If a test was not re-run, say so.
