# Jira SB-10 - Test Strategy

- Source: doc/jira-sb-10-test-scenarios.md
- Goal: maximum coverage, minimum cost, fast feedback
- Ticket tag for automation: `@SB-10`

| Layer | Scenarios | Suite | Count |
|---|---|---|---|
| UI (E2E) | 5 | smoke | 1 |
| API | 0 | sanity | 4 |
| | | feature | 0 |

Estimated runtime: smoke under 1 minute; sanity under 2 minutes. The 5 scenarios are all read-only, so the suite needs no data reset.

## Principles applied

- **Layer is UI for all five.** The app makes no server request for search or filter (only `GET /api/auth/get-session` on page load, shared by every page). The filtering runs in the browser, so the API layer has nothing to test. Each scenario is checked in the UI.
- **No data reset.** Filters change only the page view, so no scenario mutates state and no cleanup step is needed.
- **Smoke is one check.** SB-10 has one P1 smoke candidate that is also the cheapest critical path: TXN-001 (single search, cost S, no mutation). The other P1 scenarios (TXN-002, TXN-003) are sanity, because they exercise the account dropdown and combined filters rather than the critical path.
- **No drops or merges.** Each of the five scenarios covers a different acceptance criterion, so none duplicates another.

## Smoke suite

- `SB-10-TXN-001`: the description search, the core of the ticket. Cost S, no mutation, runs in seconds.

## Scenario decisions

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-10-TXN-001 | UI | smoke | S | M | Automate now | Single fill and one row check. Smoke candidate. Priority P1. |
| SB-10-TXN-002 | UI | sanity | S | M | Automate now | Single dropdown selection, check rows and count. P1. |
| SB-10-TXN-003 | UI | sanity | M | M | Automate now | Three filters combined: account, type, search. Multi-step, but read-only. P1. |
| SB-10-TXN-004 | UI | sanity | S | M | Automate now | No-results text and pagination label. P2. Message text is observed but still an open question (see Actions). |
| SB-10-TXN-005 | UI | sanity | M | M | Automate now | Reset sequence: clear search, set type, set account, check restore. P2. Follows the manual reset (no reset control). |

## Counts

| Dimension | Values |
|---|---|
| Layer | UI 5, API 0 |
| Suite | smoke 1, sanity 4, feature 0 |
| Cost | S 3, M 2, L 0 |
| Value | H 0, M 5, L 0 |
| Decision | Automate now 5, Automate with data reset 0, Explore first 0, Isolated env only 0, Drop 0 |

Totals check: 5 scenarios, 5 layer/suite/cost/value/decision rows each sum to 5.

## Actions before automation

No scenario is `Verify`, so no `Explore first` decision applies. The following open questions from `doc/jira-sb-10-test-scenarios.md` affect how the tests are written. None blocks generation.

1. **TXN-004 exact no-results text.** The test asserts "No transactions match your filters." as observed. Confirm with the product owner before the assertion is treated as the requirement. If the text changes, the test must follow the ticket's requirement, not the app.
2. **TXN-001 matching rules.** Tests assert an exact word only. Case-insensitive or partial matching is observed but not required by the ticket; do not add an assertion for it until the owner confirms.
3. **TXN-002 and TXN-003 trigger text.** After choosing an account, the dropdown shows the raw ID `acc-checking-1`. The tests check rows, not the trigger text. Do not assert the trigger text.
4. **TXN-005 reset control.** There is no single reset control. The test follows the manual reset. If a reset control is added later, update the test, not the scenario.
5. **Scope.** The dropdown lists two accounts. Confirm this is the complete set before any test relies on the count of accounts.
