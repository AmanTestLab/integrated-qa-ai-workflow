# SecureBank - Heal Report (DRY RUN, smoke only)

- Generated: 2026-11-23 (local)
- Trigger: user request, dry run of `qa-heal` for `@smoke` tests. No test code was changed.
- Result: healed 0, defect candidates 0, needs human 0, still failing 0. **No smoke run was possible** (see Blocker).

## Blocker: the smoke suite could not be run
The workspace shell cannot reach qaplayground.com (proxy answers 403, `blocked-by-allowlist`) and has no Chromium installed. Steps 1-2 of the procedure (collect failures, re-run alone) were not performed. Run `cd e2e && npm run test:smoke` on your machine and re-invoke `qa-heal` to heal real failures.

## What was checked offline
| Check | Result |
|---|---|
| Smoke tests listed (`playwright test --list --grep @smoke`) | 21 tests + 1 setup, across 10 files |
| `npm run typecheck` | clean |
| `npm run lint` | clean |
| Failure evidence on disk (`e2e/test-results/`) | 4 folders (DASH-004, NOTIF-005, SEC-010, SEC-012). None is `@smoke`; all are `@defect-check`. `.last-run.json` (06:28) says `passed`. Nothing to heal. |
| Smoke IDs traced to current `doc/securebank-test-scenarios.md` | 12 of 21 found. 9 orphans (below). |

## Findings for a human (traceability, not failures)
Smoke tests whose ID is not in the 154-scenario `doc/`:
- Only in the archived accounts-only doc: ADD-001, ADD-002, ADD-003, ADD-004, EDIT-001, DEL-001, ACCT-001, ACCT-002.
- In no scenarios doc: API-SESSION-001.

Smoke tests that trace to a scenario still marked `Verify` (expected result not confirmed): TXN-002, TXN-012, LOGIN-004, SEC-002, SESS-001.

Proposed action (not applied): either add these scenarios to `doc/` (from the archive) or rename the tests to existing IDs, then confirm the `Verify` expected results during exploration.

## Final run
Not run.
