# Jira SB-6 - Test Scenarios

- Source: `doc/jira-sb-6-context.md` (ticket SB-6, "View Recent Transactions") and `doc/jira-sb-6-app-mapping.md` (live app, 2026-12-02)
- User clarifications: dashboard View All target `/bank/transaction`; empty-ledger message `No transaction found`.
- Ticket tag for automation: `@SB-6`. Every ID carries the prefix `SB-6-`.
- Legend: type tag in each scenario title, priority P1-P3, status Ready / Verify / Defect candidate (see [legend](../.agents/skills/qa-scenarios/legend.md)).
- Summary: 8 scenarios; 6 Ready, 1 Verify, 1 Defect candidate.
- Status: approved as written (user approval, 2026-12-02). Jira: titles posted as comment 10006; SB-6 moved to `TC Creation In Progress` via transition 2 on 2026-12-02.

| Tag | P1 | P2 | P3 | Total |
|---|---:|---:|---:|---:|
| [POS] | 2 | 4 | 0 | 6 |
| [NEG] | 0 | 0 | 0 | 0 |
| [EDGE] | 0 | 1 | 0 | 1 |
| [API] | 0 | 0 | 0 | 0 |
| [SEC] | 0 | 1 | 0 | 1 |
| Total | 2 | 6 | 0 | 8 |

Status: Ready 6, Verify 1, Defect candidate 1.

## Preconditions and test data

- App: SecureBank at `https://qaplayground.com/bank/`.
- Default precondition: signed in as published test user `standard_user`, using the seed state, on `/bank/dashboard`.
- Dashboard seed includes five visible transactions. Example income: Jun 22, 2026, Direct Deposit — ACME Corp, Income, +$3,200.00. Example expense: Jun 21, 2026, Whole Foods Market, Groceries, -$87.43.
- App data is held in browser state (`bank-app-v4`). Do not reset or delete transaction data in the shared seed to force the empty-ledger case; run it only with isolated empty-state data.
- The dashboard View All target requested by the user is `/bank/transaction`. The live app currently opens `/bank/accounts`; direct navigation to the requested singular route returns 404. Existing transaction history is at `/bank/transactions`.
- Ticket acceptance criteria do not specify how many rows count as recent or their order. Current behavior shows five rows newest first.
- No transaction API operation was observed; the dashboard makes a session check (`GET /api/auth/get-session`) and renders browser-held transaction data. No `[API]` contract scenarios are included.

## Dashboard recent transactions

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-6-DASH-001 | P1 | Ready | [POS] Dashboard shows the Recent Transactions section and required columns | On `/bank/dashboard`, the section "Recent Transactions" contains the table headers Date, Description, Category, Amount. | AC1, AC2 |
| SB-6-DASH-002 | P2 | Ready | [POS] Each recent transaction shows its date, description, category, and amount | Each visible row has all four values; for example, Jun 22, 2026 / Direct Deposit — ACME Corp / Income / +$3,200.00. | AC3 |
| SB-6-DASH-003 | P2 | Ready | [POS] Income and expense amounts show the appropriate sign | Income is prefixed with `+` (observed `+$3,200.00`); expenses are prefixed with `-` (observed `-$87.43`, `-$124.50`, `-$56.99`, `-$18.75`). | AC5 |
| SB-6-DASH-004 | P2 | Ready | [POS] Transaction category labels match their transaction categories | Visible transaction labels include Income, Groceries, Utilities, Shopping, and Transport; the badge label matches its displayed text. | AC6 |
| SB-6-DASH-005 | P2 | Ready | [POS] Income transactions are visually distinct from expenses | Income amount uses emerald text classes; expense amounts use slate/white text classes. | AC4 |
| SB-6-DASH-006 | P1 | Defect candidate | [POS] View All opens the requested complete transaction history | Clicking View all should open `/bank/transaction` as clarified by the user. Currently it opens `/bank/accounts`; direct navigation to `/bank/transaction` returns HTTP 404. The existing history page is `/bank/transactions`. | AC7; user clarification |
| SB-6-DASH-007 | P2 | Verify | [EDGE] Empty transaction history shows the specified empty-state message | With no transactions, display exactly `No transaction found`. This exact empty-ledger state was not safely observable; a filtered zero-result state instead showed `No transactions match your filters.` | AC8; user clarification |
| SB-6-DASH-008 | P2 | Ready | [SEC] Signed-out visitor cannot read dashboard transactions | Opening `/bank/dashboard` while signed out redirects to `/bank/login`, displays "Sign in to your account", and renders 0 `recent-txn-row` elements. | AC1 logged-in customer precondition; verification report 2026-12-02 |

## Open questions

- None from the user clarifications. The ticket does not define the recent-row count or sorting rule; scenarios assert the observed rows and values without treating that unspecified detail as a requirement.

## Scenario coverage check

| AC | Scenarios |
|---|---|
| AC1 | SB-6-DASH-001, SB-6-DASH-008 |
| AC2 | SB-6-DASH-001 |
| AC3 | SB-6-DASH-002 |
| AC4 | SB-6-DASH-005 |
| AC5 | SB-6-DASH-003 |
| AC6 | SB-6-DASH-004 |
| AC7 | SB-6-DASH-006 |
| AC8 | SB-6-DASH-007 |

- Every acceptance criterion has a scenario.
- `[NEG]`: the dashboard accepts no user-entered input; unauthorized access is covered by the `[SEC]` scenario.
- `[API]`: none; transaction data is browser-held and no transaction endpoint was observed.
- `SB-6-DASH-007` requires an isolated state with no transactions.
