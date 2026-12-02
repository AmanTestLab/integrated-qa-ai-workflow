# Jira SB-6 - Test Strategy

- Source: `doc/jira-sb-6-test-scenarios.md` (8 scenarios; current row statuses: 6 Ready, 1 Verify, 1 Defect candidate)
- Goal: maximum coverage, minimum cost, fast feedback
- Ticket tag: every test uses `@SB-6`; run with `npx playwright test --grep @SB-6` from `e2e/`.
- Pyramid shape: UI 8, API 0. The dashboard renders browser-held transaction data, and no transaction API operation was observed.

| Suite | Count | Estimated runtime | Target |
|---|---:|---|---|
| smoke | 2 | under 30 seconds | under 3 minutes |
| sanity | 6 | under 1 minute | under 10 minutes per module |
| feature | 0 | — | nightly or on demand |

## Principles applied

1. Keep these checks at the UI layer: they cover rendered transaction fields, sign/color distinctions, navigation, and signed-out redirection. The data is client-side, so there is no useful API layer for these requirements.
2. Put SB-6-DASH-006 in smoke because it is a P1 navigation requirement. It is a defect candidate: the app currently opens `/bank/accounts`, and the user-requested `/bank/transaction` returns 404. Keep the expected destination exact; do not weaken the assertion to match current behavior. The application is not in this repository, so the product team must fix the route/link for the check to pass.
3. SB-6-DASH-007 remains `Explore first`. Verifying it needs a true no-transaction state in an isolated environment; do not reset shared seed data.
4. There are no P3 scenarios, so the feature suite is empty. All scenarios are in the dashboard recent-transactions module.

## Smoke suite

| ID | Why in smoke |
|---|---|
| SB-6-DASH-001 | P1: dashboard transaction summary and required columns render. |
| SB-6-DASH-006 | P1: the dashboard navigation reaches the requested full transaction history route; currently a defect candidate. |

## Scenario decisions

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-6-DASH-001 | UI | smoke | S | M | Automate now | Assert the section and four required headers. |
| SB-6-DASH-006 | UI | smoke | S | H | Automate now | P1 defect check for `/bank/transaction`; current link opens Accounts and requested path returns 404. |
| SB-6-DASH-002 | UI | sanity | S | M | Automate now | Check each visible row's date, description, category, and amount. |
| SB-6-DASH-003 | UI | sanity | S | M | Automate now | Check plus/minus signs on income and expense amounts. |
| SB-6-DASH-004 | UI | sanity | S | M | Automate now | Check displayed category labels against the transaction labels. |
| SB-6-DASH-005 | UI | sanity | S | M | Automate now | Check income and expense styling is visually distinct. |
| SB-6-DASH-008 | UI | sanity | S | H | Automate now | Verified signed-out redirect and absence of transaction rows. |
| SB-6-DASH-007 | UI | sanity | M | M | Explore first | Empty-ledger text needs verification with isolated no-transaction data. |

## Counts

| Measure | Counts |
|---|---|
| Layer | UI 8 / API 0 |
| Suite | smoke 2 / sanity 6 / feature 0 |
| Cost | S 7 / M 1 / L 0 |
| Value | H 2 / M 6 / L 0 |
| Decision | Automate now 7 / Automate with data reset 0 / Explore first 1 / Isolated env only 0 / Drop 0 |

## Actions before automation

1. Implement or correct the View All route in the application. It is outside this repository; SB-6-DASH-006 should retain the requested `/bank/transaction` target and will expose the current defect if run before the app is fixed.
2. Provide isolated empty-ledger data and run `qa-verify SB-6` for SB-6-DASH-007. Do not clear transactions from the shared seed.
3. The remaining 7 scenarios can be automated now, subject to the known route defect result for SB-6-DASH-006.
