# Jira SB-10 - Test Strategy

- Source: doc/jira-sb-10-test-scenarios.md
- Goal: maximum coverage, minimum cost, fast feedback
- Status: awaiting approval. Decisions are proposed; no tests are generated yet.

| Layer | Scenarios | Suite | Scenarios | Est. runtime |
|---|---:|---|---:|---|
| UI (E2E) | 5 | smoke | 1 (TXN-001) | about 1 min |
| API | 0 | sanity | 2 (TXN-002, TXN-004) | about 2 min |
| | | feature | 2 (TXN-003, TXN-005) | about 2 min |

## Principles applied

- No API layer. The filters run in the browser with no request (only `GET /api/auth/get-session` on load), so every scenario is UI. Nothing is pushed down.
- No data reset. All five scenarios only change the view, not the seed transactions, so every decision is `Automate now`.
- Smoke takes one P1 check, not both search and combined filters. TXN-001 is the cheapest P1 that proves the list responds to the user, and its fixed values are the seed's 18 transactions.
- No overlaps. TXN-005 is the only scenario covering the no-match message and reset, so nothing is merged or dropped.

## Smoke suite

- **SB-10-TXN-001** (search narrows the list): the only P1 in smoke. One action and a row count, with no data change. It shows the module responds.

## Scenario decisions

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-10-TXN-001 | UI | smoke | S | M | Automate now | Smoke set. Pins case-insensitive substring matching (open question 1 in the scenarios file). |
| SB-10-TXN-002 | UI | sanity | S | M | Automate now | Checks rows, not the Account trigger text (raw IDs, open question 3). |
| SB-10-TXN-003 | UI | feature | S | M | Automate now | Checks row signs for Debits and Credits. |
| SB-10-TXN-004 | UI | sanity | M | M | Automate now | Three controls in one flow; deterministic, no timing dependency. |
| SB-10-TXN-005 | UI | feature | M | M | Automate now | Covers AC6 and AC7 together. The message wording is the app's own (open question 6). |

## Counts

| Dimension | Values |
|---|---|
| Layer | UI 5, API 0 |
| Suite | smoke 1, sanity 2, feature 2 |
| Cost | S 3, M 2, L 0 |
| Value | H 0, M 5, L 0 |
| Decision | Automate now 5, Automate with data reset 0, Explore first 0, Isolated env only 0, Drop 0 |

Total 5 = 5 (layer) = 5 (suite) = 5 (decision).

## Actions before automation

- No blockers. All five scenarios are `Ready`, and the expected results pin the behavior observed in the app mapping (2026-12-08 21:48 IST).
- The expected results depend on the seed data: 18 transactions, and the account and row values quoted in the scenarios. If the seed changes, update the counts and rows in TXN-001 to TXN-005.
- Open product questions in the scenarios file (substring vs whole-word matching, raw account IDs in the Account trigger, the no-results wording, no single reset control) are not decided by this strategy. If the product owner changes any of them, the affected scenarios need updating before they are automated.
- Not covered by the 5-scenario limit (see the scenarios file): sorting, page-2 behavior, CSV export, reload state, whitespace and special-character searches. Add scenarios before strategy if these are wanted.
