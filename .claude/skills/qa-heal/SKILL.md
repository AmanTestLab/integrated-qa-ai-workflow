---
name: qa-heal
description: Diagnose and repair failing SecureBank Playwright tests after a run, using the HTML report, JUnit file, traces and error-context.md. Classifies each failure (locator, data, timing, environment, app defect, unclear), applies the smallest justified fix, re-runs only the failing tests, and writes a heal report under doc/. Use when tests fail in a run or in CI, or when asked to heal, repair or triage failing tests. Not for generating new tests (use qa-generate-test).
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

## Hard rules

- Never weaken an assertion, widen a matcher, remove a check, add `test.skip`, add `retries`, or add a fixed wait to turn a test green.
- Never change a scenario's expected result to match what the app does. A real mismatch is a defect candidate.
- For an app defect: keep the correct expectation, tag the test `@defect-check`, wrap the assertion in `test.fail(true, '<ID>: <what is wrong>')`, and list it in the report as needing human confirmation. Do not edit `doc/` scenarios; propose the status change to `Defect candidate` in the report.
- Do not change tests that pass. Do not refactor beyond the fix.
- No real credentials; use only `testData/users.ts`.
- Do not commit or push. A human reviews the diff. If running in CI, open a pull request instead of pushing to `main`.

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
