---
name: qa-coverage-gap
description: Find coverage gaps by comparing the test scenarios markdown (doc/<project>-test-scenarios.md) with the automated Playwright specs and the last HTML test run (e2e/playwright-report/index.html). Writes a dated gap report to doc/<project>-coverage-gap-YYYY-MM-DD-HHMM.md. Use when asked which scenarios are not automated, not run, failing or skipped, or for a coverage gap check.
---

# qa-coverage-gap

Show which test scenarios are not covered by a passing automated test, and why. The comparison is done by a script so the counts are exact. Your job is to run it, check the output, and summarize it.

## Inputs

- Scenarios: `doc/<project>-test-scenarios.md` (from `qa-scenarios`).
- Automated tests: `e2e/tests/**/*.spec.ts`. A test is linked to a scenario when its title starts with the scenario ID, for example `LOGIN-001 [POS] ...`.
- Last run: `e2e/playwright-report/index.html`. Playwright embeds the run data in this file as a base64 zip. The script reads it directly, so no test run is needed.

## Procedure

1. Run the script from the repo root (it also infers the root from its own location, so any directory works). Use the default project name unless the user names another:

   ```bash
   python3 .claude/skills/qa-coverage-gap/scripts/coverage_gap.py --project securebank
   ```

   Options: `--title` (heading name), `--report <html>` (another report), `--scenarios`, `--specs`, `--out-dir`.
2. Read the file it prints. Check the warnings at the top of the report. A stale or partial report changes what the gaps mean.
3. Reply with a short summary: the scenario count, the coverage percentage, the counts for each gap type, the critical P1 gaps, and the output file path (absolute).
4. Do not edit scenarios, specs, or the report. This skill only reports. If the user wants gaps fixed, that is a separate step (automation or a new test run).

## Gap types

| Gap | Meaning |
|---|---|
| Not automated | No test title carries the scenario ID |
| Automated, not in last run | A test exists but the HTML report does not include it |
| Skipped in last run | Reported as skipped |
| Failing in last run | Reported as failed |
| Flaky in last run | Passed only after a retry |

Also reported: P1 scenarios without a passing test, automated scenarios still marked `Verify`, and automated test IDs that match no scenario (orphans).

## Rules

- Count coverage only from passing tests. A scenario with a test that was skipped or never run is not covered.
- Use the file name pattern from the script: `doc/<project>-coverage-gap-YYYY-MM-DD-HHMM.md`. Each run writes a new file and keeps the old ones.
- If the script fails because the scenarios file is missing, stop and tell the user to run `qa-scenarios` first.
- If the report is missing, the script still runs and treats every automated test as not run. Say so in the summary.
