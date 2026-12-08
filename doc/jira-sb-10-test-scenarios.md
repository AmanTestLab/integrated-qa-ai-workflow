# Jira SB-10 - Test Scenarios

- Source: `doc/jira-sb-10-context.md` (ticket SB-10, "Search and Filter Transactions") and `doc/jira-sb-10-app-mapping.md` (live app, 2026-12-08 21:48 IST; all seven criteria `Behaves as required`).
- Ticket tag for automation: `@SB-10`. Every ID carries the prefix `SB-10-`.
- Legend: type tag in each scenario title, priority P1-P3, status Ready / Verify / Defect candidate (see [legend](../.claude/skills/qa-scenarios/legend.md)).
- Scope: limited to 5 scenarios by the skill's rule. AC6 and AC7 share one scenario because they are one flow (no match, then reset). Coverage left out is listed under "Scenario coverage check".
- Summary: 5 scenarios; 5 Ready, 0 Verify, 0 Defect candidate.
- Status: approved as written (user approval, 2026-12-08). Jira: titles posted as comment 10018; SB-10 moved to `TC Creation In Progress` via transition 2 on 2026-12-08.

| Tag | P1 | P2 | P3 | Total |
|---|---:|---:|---:|---:|
| [POS] | 2 | 2 | 0 | 4 |
| [NEG] | 0 | 1 | 0 | 1 |
| [EDGE] | 0 | 0 | 0 | 0 |
| [API] | 0 | 0 | 0 | 0 |
| [SEC] | 0 | 0 | 0 | 0 |
| Total | 2 | 3 | 0 | 5 |

## Preconditions and test data

- App: SecureBank at `https://qaplayground.com/bank/`, page `/bank/transactions`.
- Default precondition: signed in as published test user `standard_user` from the seed state, on `/bank/transactions`, with all filters at their defaults (Account "All accounts", Type "All", search empty).
- Seed accounts: Everyday Checking, High-Yield Savings.
- Seed transactions for `standard_user`: 18, shown 10 per page (page 1 "Showing 1–10 of 18", page 2 "Showing 11–18 of 18").
- Filters are client-side only: no request is made when a filter changes (only `GET /api/auth/get-session` on page load), so there are no `[API]` scenarios. Rules are checked in the UI.
- Filters change only the view. No scenario changes data, so none is destructive.

## Transactions

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-10-TXN-001 | P1 | Ready | [POS] Typing a description in the search field narrows the list to matching transactions without submitting | On the seed list, type `Uber` in "Search description…" without pressing Enter or any button. The list shows one row, "Uber" (Jun 18, 2026, -$18.75), and the count reads "Showing 1–1 of 1". Clearing the field restores "Showing 1–10 of 18". Typing `uber` (lowercase) shows the same row, and typing `Ub` shows two rows ("Uber", "Netflix Subscription"), so matching is case-insensitive substring on the description. | AC1, AC2 (mapping: as required) |
| SB-10-TXN-002 | P1 | Ready | [POS] Selecting an account in the Account dropdown shows only that account's transactions | Open the Account dropdown (options "All accounts", "Everyday Checking", "High-Yield Savings"), select "High-Yield Savings". The count reads "Showing 1–6 of 6" and every row belongs to that account: Interest Payment (+$42.67), Transfer to Checking (-$500.00), Monthly Savings Deposit (+$1,000.00), Interest Payment (+$40.12), Monthly Savings Deposit (+$1,000.00), Interest Payment (+$38.50). Selecting "All accounts" restores "Showing 1–10 of 18". | AC3 (mapping: as required) |
| SB-10-TXN-003 | P2 | Ready | [POS] Selecting Debits in the type filter shows only negative transactions, and Credits only positive ones | Click "Debits": the count reads "Showing 1–10 of 10" and every amount is negative (for example Whole Foods Market -$87.43, Uber -$18.75). Click "Credits": the count reads "Showing 1–8 of 8" and every amount is positive (for example Direct Deposit — ACME Corp +$3,200.00). Click "All": the count reads "Showing 1–10 of 18". The group offers exactly "All", "Credits", "Debits", with "All" pressed on load. | AC4 (mapping: as required) |
| SB-10-TXN-004 | P1 | Ready | [POS] Combining Account, Type and search filters shows only transactions that match all of them | Select Account "Everyday Checking", Type "Credits", then type `a` in the search field. The count reads "Showing 1–3 of 3" and the rows are Direct Deposit — ACME Corp (+$3,200.00), Transfer from Savings (+$500.00), Freelance Payment — Design Work (+$850.00). Each description contains "a", each is a credit, and each belongs to Everyday Checking. | AC5 (mapping: as required) |
| SB-10-TXN-005 | P2 | Ready | [NEG] A search with no match shows "No transactions match your filters.", and clearing the search restores all 18 transactions | With Account "All accounts" and Type "All", type `zzzz` in the search field. The table body shows the message "No transactions match your filters." (in the table, not as a toast), the count reads "No transactions", and no transaction rows are shown. Clear the search field: the count reads "Showing 1–10 of 18", and page 2 ("›") shows "Showing 11–18 of 18". The ticket names no reset control, so the reset is done by clearing the search and setting Account to "All accounts" and Type to "All". | AC6, AC7 (mapping: as required; ticket gives no message text, so the quoted app text is the expected result) |

### Open questions affecting these scenarios

These come from the mapping's "Questions for the product owner". Each scenario states what the app does today. None is guessed.

- SB-10-TXN-001 and open question 1: the app matches substrings ("Ub" matches "Netflix Subscription") and ignores case. Whole-word or case-sensitive matching would change the expected result.
- SB-10-TXN-002 and open question 3: the Account trigger shows the raw ID ("acc-savings-1", "acc-checking-1") after a selection, and "all" when none is selected. The scenario checks the rows, not the trigger text. Showing account names is a separate question.
- SB-10-TXN-005 and open questions 6 and 7: the no-results wording "No transactions match your filters." is the app's own, since the ticket gives none. A single "Reset filters" control does not exist; the reset is per control.
- SB-10-TXN-001 and open question 2: the check set the search value in one step, so per-keystroke updates and any debounce were not measured.

## Scenario coverage check

| AC | Scenario | Note |
|---|---|---|
| AC1 Description search field | SB-10-TXN-001 | |
| AC2 Dynamic results | SB-10-TXN-001 | Per-keystroke timing not measured (open question 2) |
| AC3 Account dropdown | SB-10-TXN-002 | |
| AC4 Type filter All / Credits / Debits | SB-10-TXN-003 | |
| AC5 Filters combine | SB-10-TXN-004 | Shows AND across all three filters |
| AC6 No-results message | SB-10-TXN-005 | |
| AC7 Clear and reset | SB-10-TXN-005 | Shares the scenario with AC6 because they form one flow |

Left out by the 5-scenario limit (candidates for a later batch):

- Sorting by Date, Category or Amount (`all-txn-sort-*-header`). The ticket does not mention sorting.
- Filter behavior on page 2: a filter change returns to page 1 ("Showing 1–10 of 16" after a search on page 2). Not in the ticket.
- Download CSV (`download-all-transactions-btn`). Not in the ticket.
- Filter state after a page reload. Not tested.
- Search with leading or trailing spaces, or special characters. Not tested.
- Account name shown in the Account trigger (open question 3). A display question, not a criterion.
