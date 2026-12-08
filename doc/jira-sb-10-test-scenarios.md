# Jira SB-10 - Test Scenarios

- Source: `doc/jira-sb-10-context.md` (ticket SB-10, "Search and Filter Transactions") and `doc/jira-sb-10-app-mapping.md` (live app, 2026-12-08, all seven criteria "Behaves as required").
- Ticket tag for automation: `@SB-10`. Every ID carries the prefix `SB-10-`.
- Legend: type tag in each scenario title, priority P1-P3, status Ready / Verify / Defect candidate (see [legend](../.claude/skills/qa-scenarios/legend.md)).
- Scope: limited to 5 scenarios by the skill's rule. Coverage left out is listed under "Scenario coverage check".
- Summary: 5 scenarios; 5 Ready, 0 Verify, 0 Defect candidate.
- Status: approved as written (user approval, 2026-12-08). Jira: titles posted as comment 10020; SB-10 moved to `TC Creation In Progress` via transition 2.

| Tag | P1 | P2 | P3 | Total |
|---|---:|---:|---:|---:|
| [POS] | 3 | 1 | 0 | 4 |
| [NEG] | 0 | 1 | 0 | 1 |
| [EDGE] | 0 | 0 | 0 | 0 |
| [API] | 0 | 0 | 0 | 0 |
| [SEC] | 0 | 0 | 0 | 0 |
| Total | 3 | 2 | 0 | 5 |

## Preconditions and test data

- App: SecureBank at `https://qaplayground.com/bank/`, page `/bank/transactions`.
- Default precondition: signed in as published test user `standard_user` from the seed state, on `/bank/transactions`. Unfiltered list: 18 transactions, page 1 shows 10 ("Showing 1–10 of 18").
- Accounts in the Account dropdown: "All accounts" (default), "Everyday Checking", "High-Yield Savings".
- Type filter buttons: "All" (default pressed), "Credits", "Debits".
- Everyday Checking, unfiltered: 12 transactions.
- Read-only: filters change only the page view. No data is written, so each test starts from the seed session.
- No server request is made by search or filter (only `GET /api/auth/get-session` on page load), so there are no `[API]` scenarios. Rules are checked in the UI.

## Transactions

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-10-TXN-001 | P1 | Ready | [POS] Description search "Uber" narrows the list to the one matching transaction | Type "Uber" in the Search field. Results update without a submit. One row: Jun 18, 2026, Everyday Checking, "Uber", Transport, "-$18.75". "Showing 1–1 of 1". | AC1, AC2 (mapping: as required) |
| SB-10-TXN-002 | P1 | Ready | [POS] Account dropdown "Everyday Checking" shows only that account's transactions | Choose "Everyday Checking" in the Account dropdown. Every row shows Account "Everyday Checking". "Showing 1–10 of 12" on page 1; the Everyday Checking list spans 2 pages. | AC3 (mapping: as required) |
| SB-10-TXN-003 | P1 | Ready | [POS] Account, type and search filters together show only the rows matching all three | Choose "Everyday Checking", click "Credits", type "Direct" in Search. One row: Jun 22, 2026, Direct Deposit — ACME Corp, Income, "+$3,200.00". "Showing 1–1 of 1". With "Credits" and no search, the same account shows 3 rows. | AC4, AC5 (mapping: as required) |
| SB-10-TXN-004 | P2 | Ready | [NEG] A search with no matches shows "No transactions match your filters." | Type "zzzz-none" in Search. Table body shows "No transactions match your filters."; pagination shows "No transactions"; filter controls remain visible. | AC6 (mapping: as required; text observed, not named in the ticket) |
| SB-10-TXN-005 | P2 | Ready | [POS] Clearing the search and setting type "All" and account "All accounts" restores the full list | From a filtered state (search "Uber", type "Debits", account "Everyday Checking"), clear Search, click "All", choose "All accounts". "All" is pressed; the Search field is empty; "Showing 1–10 of 18"; the first row is Jun 22, 2026, Direct Deposit — ACME Corp. | AC7 (mapping: as required; no single reset control, see question 4) |

## API

None. The app makes no request for search or filter. Rules are checked in the UI (see Preconditions).

## Security

None in this scope. The 5-scenario limit leaves input-handling checks (markup or script in the search field, rendered as text) out of scope; see the coverage check.

## Open questions affecting these scenarios

| # | Affects | Question |
|---|---|---|
| 1 | TXN-004 | What exact no-results text should the app show? The app shows "No transactions match your filters." in the table and "No transactions" in pagination. Both are used as the expected results here. Confirm before automation. |
| 2 | TXN-001 | Should the description search be case-insensitive and partial? The app is (observed: "uber" and "Ube" each match "Uber"). The scenarios test an exact word only, so this is not yet asserted. |
| 3 | TXN-002, TXN-003 | After selecting an account, the Account dropdown shows the raw ID "acc-checking-1" instead of "Everyday Checking". The scenarios check the rows, not the trigger text. Is the raw ID intended? |
| 4 | TXN-005 | The app has no single "Reset filters" control. Reset is manual (clear search, type All, account All). Should a reset control exist? The scenario follows the manual reset. |
| 5 | Scope | The ticket says "across my accounts". The dropdown lists two accounts for this user. Confirm this is the complete set. |

## Scenario coverage check

Covered by the 5 scenarios: AC1 (TXN-001), AC2 (TXN-001), AC3 (TXN-002), AC4 (TXN-003, partly; "All" and "Debits" are not asserted alone), AC5 (TXN-003), AC6 (TXN-004), AC7 (TXN-005).

Left out by the 5-scenario limit (candidates for a later batch):
- Type "Debits" alone, and "All" as the default on load (AC4 in full).
- Search with no other filter and with the rows spanning pages (page 2 and page reset when a filter changes).
- Case-insensitive or partial description matching (question 2).
- Account dropdown "High-Yield Savings" and the "All accounts" option on its own.
- Sorting (Date, Category, Amount headers) while filtered.
- "Download CSV": whether it exports the filtered rows (not in the ticket).
- Filter state after a page reload (not in the ticket).
- Input handling for the search field (markup or script shown as text), as a `[SEC]` scenario.
