# Jira SB-11 - Test Scenarios

- Source: `doc/jira-sb-11-context.md` (ticket SB-11, "View, Sort, Paginate and Export Transactions") and `doc/jira-sb-11-app-mapping.md` (live app, 2026-12-09 13:54 IST, page `/bank/transactions`; AC1 to AC8 all Behaves as required).
- Ticket tag for automation: `@SB-11`. Every ID carries the prefix `SB-11-`.
- Legend: type tag in each scenario title, priority P1-P3, status Ready / Verify / Defect candidate (see [legend](../.claude/skills/qa-scenarios/legend.md)).
- Scope: limited to 5 scenarios by the skill's rule. Coverage left out is listed under "Scenario coverage check".
- Summary: 5 scenarios; 5 Ready, 0 Verify, 0 Defect candidate.
- Status: scenarios approved and posted to Jira (comment 10024); SB-11 moved to `TC Creation In Progress`. TXN-005 verified 2026-12-09 (doc/jira-sb-11-verification-2026-12-09-1356.md) and set to Ready.

| Tag | P1 | P2 | P3 | Total |
|---|---:|---:|---:|---:|
| [POS] | 3 | 1 | 0 | 4 |
| [NEG] | 0 | 0 | 0 | 0 |
| [EDGE] | 0 | 1 | 0 | 1 |
| [API] | 0 | 0 | 0 | 0 |
| [SEC] | 0 | 0 | 0 | 0 |
| Total | 3 | 2 | 0 | 5 |

## Preconditions and test data

- App: SecureBank at `https://qaplayground.com/bank/`, page `/bank/transactions`.
- Default precondition: signed in as published test user `standard_user` from the seed state, on `/bank/transactions`. Each test starts from the seed session.
- Seed data for `standard_user`: 18 transactions across Everyday Checking and High-Yield Savings, dated 2026-04-20 to 2026-06-22.
- Default page size: 10. Default sort: Date, descending.
- Everything on this page is browser-held state (`bank-app-v4`) and client-side. No server request is made beyond `GET /api/auth/get-session` on page load, so there are no `[API]` scenarios. Rules are checked in the UI and in the download.
- Nothing changes shared data. The sort, page and download actions do not alter any transaction.

## Transactions

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-11-TXN-001 | P1 | Ready | [POS] Transactions table shows the five columns, sorted by date descending, with 10 rows and the total and range | On `/bank/transactions` from the seed session: column headers are "Date", "Account", "Description", "Category ↕", "Amount ↕"; the Date header has `aria-sort="descending"`; the first row is "Jun 22, 2026"; the table has 10 rows; the info text reads "Showing 1–10 of 18". | AC1, AC2, AC4, AC7 (mapping: as required) |
| SB-11-TXN-002 | P1 | Ready | [POS] Sorting by Category and by Amount works in both directions across all 18 records | Click Category: `aria-sort="descending"`, page 1 starts "Utilities", "Utilities", "Transport". Click again: `aria-sort="ascending"`, page 1 starts "Dining", "Entertainment", "Groceries". Click Amount: `aria-sort="descending"`, page 1 starts "+$3,200.00", "+$1,000.00", "+$1,000.00". Click again: `aria-sort="ascending"`, page 1 starts "-$500.00", "-$124.50", "-$87.43". Page 2 continues the same order in each case, so the sort covers all 18 records. | AC3 (mapping: as required) |
| SB-11-TXN-003 | P1 | Ready | [POS] Next and Previous move between pages, highlight the current page and update the range text | From page 1, click Next: info text "Showing 11–18 of 18"; 8 rows; the page button "2" has `aria-current="page"`; Next is disabled; Previous is enabled. Click Previous: info text "Showing 1–10 of 18"; the page button "1" has `aria-current="page"`. | AC5, AC6, AC7 (mapping: as required) |
| SB-11-TXN-004 | P2 | Ready | [POS] Download CSV downloads `transactions.csv` with all 18 transaction records | With the default sort, click Download CSV (`download-all-transactions-btn`). A download named `transactions.csv` is produced. Its first line is `ID,Date,Account,Description,Category,Amount`, followed by 18 data rows, one per transaction, in date ascending order. The rows are all records, not only the 10 on page 1. | AC8 (mapping: as required); questions 1, 2, 3, 10, 11 |
| SB-11-TXN-005 | P2 | Ready | [EDGE] Clicking a sort header while on page 2 returns the table to page 1 with the new sort applied | From page 2 (after Next), click the Category header. The URL stays `/bank/transactions`. Page 1 is shown: info text "Showing 1–10 of 18", page button "1" has `aria-current="page"`. The Category header has `aria-sort="descending"`. The first rows are "Utilities" (Jun 20, 2026), "Utilities" (Jun 12, 2026), "Transport" (Jun 18, 2026). The Date header has `aria-sort="none"`. No console warnings or errors. Verified 2026-12-09 (doc/jira-sb-11-verification-2026-12-09-1356.md). | AC3, AC5 (verified); question 5 stays open for the product owner |

### Open questions affecting these scenarios

These come from the app mapping's questions for the product owner. No answer has been assumed.

1. TXN-001, TXN-004: the table shows Date as "Jun 22, 2026", while the CSV shows "2026-06-22". Which date format should the export use?
2. TXN-004: the table shows amounts as "+$3,200.00"; the CSV shows "3200" (no sign, currency or decimals). Which format should the export use?
3. TXN-004: the CSV has an `ID` column that the table does not show. Is it intended?
4. TXN-001: the Date header shows no "↕" sort indicator, while Category and Amount show one. Should Date show the same indicator?
5. TXN-005: when the user is on page 2 and clicks a sort header, should the table return to page 1? The ticket does not say.
6. TXN-002: the first click on a new column sorts descending. The ticket names no direction for a first click.
7. TXN-002, TXN-004: records that share a date, category or amount have no defined tie order. Is one required?
8. TXN-004: does the CSV always export all records, or only a filtered or sorted view? Does the CSV order always follow the table sort?
9. TXN-003: should first and last page controls exist, in addition to Previous, Next and the numbered buttons?
10. TXN-001: is "Showing 1–10 of 18" the intended range wording?

## Scenario coverage check

| AC | Covered by | Note |
|---|---|---|
| AC1 columns | TXN-001 | |
| AC2 default sort | TXN-001 | |
| AC3 sort by Date, Category, Amount | TXN-002 (Category, Amount); TXN-005 (sort from page 2, Verify) | Date sort is observed in the app mapping but not as a scenario; the scenario count is capped at 5. |
| AC4 10 per page | TXN-001 | |
| AC5 pagination | TXN-003; TXN-005 (Verify) | |
| AC6 current page highlight | TXN-003 | |
| AC7 total and range | TXN-001, TXN-003 | |
| AC8 Download CSV | TXN-004 | |

Not covered (outside the 5-scenario limit, or outside the ticket):

- Date sort direction and the Date header's missing sort indicator (questions 4 and 6).
- Account and Description are not sortable. The ticket names no sort for them.
- Search box, account filter and type filter on the same page (not named by the ticket).
- Dashboard "Recent Transactions" table (not named by the ticket).
- Empty state (no transactions), reload persistence of sort and page, narrow layout, and keyboard-only operation.
- Negative and security cases for this page: the page takes no user input beyond the search box, which the ticket does not name.
