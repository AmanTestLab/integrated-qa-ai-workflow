# Jira SB-11 - App Mapping

- Context: doc/jira-sb-11-context.md
- Generated: 2026-12-09 13:54 (+05:30)
- Tooling: Playwright CLI (`npx playwright cli -s=qa`) from the saved seed session (.auth/standard.json), signed in as `standard_user`, viewport from `VIEWPORT`. Page: `/bank/transactions`.
- Result: as required 8, differently 0, not present 0, not observable 0

## Criteria

| AC | Criterion (as written) | Page / route | Status |
|---|---|---|---|
| AC1 | Transactions should be displayed in a table with the following columns: Date, Account, Description, Category, Amount | `transactions` | Behaves as required |
| AC2 | Transactions should be sorted by date in descending order by default. | `transactions` | Behaves as required |
| AC3 | User should be able to sort transactions by Date, Category, and Amount in ascending or descending order. | `transactions` | Behaves as required |
| AC4 | The transaction list should display 10 records per page by default. | `transactions` | Behaves as required |
| AC5 | User should be able to navigate between pages using pagination controls. | `transactions` | Behaves as required |
| AC6 | The current page should be visually highlighted. | `transactions` | Behaves as required |
| AC7 | The total number of transactions and currently displayed record range should be shown. | `transactions` | Behaves as required |
| AC8 | Clicking the Download CSV button should download the transaction data in CSV format. | `transactions` | Behaves as required |

## Details

### AC1 Table columns
- Criterion: "Transactions should be displayed in a table with the following columns: Date, Account, Description, Category, Amount"
- Page: `/bank/transactions`
- Controls: table | `getByTestId('all-transactions-table')`; header cells | `all-txn-sort-date-header`, `all-txn-sort-category-header`, `all-txn-sort-amount-header`; Account and Description headers have no test ID (locate by role `columnheader` and name)
- Steps done: read the table header and the first rows.
- Observed: headers "Date", "Account", "Description", "Category ↕", "Amount ↕". Row cells: date ("Jun 22, 2026"), account ("Everyday Checking" / "High-Yield Savings"), description, category badge (`all-txn-category-badge`), amount (`all-txn-amount`).
- Network: client-side only
- Console: none
- Status: Behaves as required, because all five columns are present in the criterion's order.

### AC2 Default sort
- Criterion: "Transactions should be sorted by date in descending order by default."
- Page: `/bank/transactions`
- Controls: `all-txn-sort-date-header` (`aria-sort="descending"` on load)
- Steps done: read the first page on load.
- Observed: page 1 starts "Jun 22, 2026" and runs down to "Jun 14, 2026"; the Date header has `aria-sort="descending"`.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the default order is newest first.

### AC3 Sort by Date, Category, Amount
- Criterion: "User should be able to sort transactions by Date, Category, and Amount in ascending or descending order."
- Page: `/bank/transactions`
- Controls: `all-txn-sort-date-header`, `all-txn-sort-category-header`, `all-txn-sort-amount-header` (each a `th`, clicked to sort)
- Steps done: clicked Category (twice), Amount (twice), then Date (twice). Read `aria-sort` and the first page after each click.
- Observed:
  - Category, first click: `aria-sort="descending"`; page 1 starts "Utilities", "Utilities", "Transport", "Transfer", ..., "Income" (descending alphabetical).
  - Category, second click: `aria-sort="ascending"`; page 1 starts "Dining", "Entertainment", "Groceries", ... (ascending alphabetical).
  - Amount, first click: `aria-sort="descending"`; page 1 starts "+$3,200.00", "+$1,000.00", "+$1,000.00", ..., "-$15.99" (numeric descending).
  - Amount, second click: `aria-sort="ascending"`; page 1 starts "-$500.00", "-$124.50", "-$87.43", ... (numeric ascending).
  - Date, first click: `aria-sort="descending"`; page 1 runs Jun 22 down to Jun 14.
  - Date, second click: `aria-sort="ascending"`; page 1 starts "Apr 20, 2026", "May 1, 2026", "May 20, 2026".
  - In each case the sort covered all 18 records, not only the first page: page 2 continued the same order.
  - The first click on a new column sorts descending. The ticket does not say which direction a first click should use, so both directions are covered.
- Network: client-side only
- Console: none
- Status: Behaves as required, because all three columns sort in both directions across the full set.

### AC4 Page size
- Criterion: "The transaction list should display 10 records per page by default."
- Page: `/bank/transactions`
- Controls: rows `all-txn-row`; info `all-txn-pagination-info`
- Steps done: counted rows on load.
- Observed: 10 rows on page 1; info text "Showing 1–10 of 18".
- Network: client-side only
- Console: none
- Status: Behaves as required, because the first page has 10 rows.

### AC5 Pagination navigation
- Criterion: "User should be able to navigate between pages using pagination controls."
- Page: `/bank/transactions`
- Controls: next `all-txn-pagination-next`; previous `all-txn-pagination-prev`; page-number buttons inside `all-txn-pagination-controls`
- Steps done: clicked Next, read page 2, then clicked Previous to return to page 1.
- Observed: page 2 shows 8 rows, "Showing 11–18 of 18", Next disabled, Previous enabled. Previous returned to page 1 ("Showing 1–10 of 18").
- Network: client-side only
- Console: none
- Status: Behaves as required, because both directions move between pages with the correct rows.

### AC6 Current page highlight
- Criterion: "The current page should be visually highlighted."
- Page: `/bank/transactions`
- Controls: page-number buttons in `all-txn-pagination-controls`; the active button has `aria-current="page"` and the class `bg-violet-600 text-white`
- Steps done: read the active page on pages 1 and 2.
- Observed: the active button matches the page shown ("1" on page 1, "2" on page 2), with `aria-current="page"` and the violet background class.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the current page button carries both the ARIA marker and the highlight style.

### AC7 Total and record range
- Criterion: "The total number of transactions and currently displayed record range should be shown."
- Page: `/bank/transactions`
- Controls: `all-txn-pagination-info` (text "Showing X–Y of Z")
- Steps done: read the info text on pages 1 and 2.
- Observed: "Showing 1–10 of 18" on page 1; "Showing 11–18 of 18" on page 2.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the total and the range change with the page.

### AC8 Download CSV
- Criterion: "Clicking the Download CSV button should download the transaction data in CSV format."
- Page: `/bank/transactions`
- Controls: `download-all-transactions-btn` (text "Download CSV"); run-code with `page.waitForEvent("download")`
- Steps done: clicked Download CSV on page 1 (sort: Date ascending) and saved the file to the scratchpad (not the repository).
- Observed: file `transactions.csv`, 1647 bytes, header row `ID,Date,Account,Description,Category,Amount`, then 18 data rows (all records, not only the 10 on page 1). Dates are ISO (`2026-04-20`), amounts are plain numbers with no currency sign and no fixed decimals (`38.5`, `-48`, `3200`), and the file contains an `ID` column that the table does not show. Rows were in the same date-ascending order as the table at the time of download.
- Network: client-side only (the download is generated in the browser)
- Console: none
- Status: Behaves as required, because the click downloads a CSV file that contains the transaction data. The ticket does not define the CSV columns, date or amount formats, or which rows are exported, so the file's exact layout is covered by questions, not by a mismatch.

## Questions for the product owner

| # | AC | Question |
|---|---|---|
| 1 | AC1 | The table shows Date, Account, Description, Category and Amount. The CSV adds an `ID` column the table does not show. Is the `ID` column intended in the export? |
| 2 | AC1 | Dates are shown as "Jun 22, 2026" in the table and "2026-06-22" in the CSV. Which format should the export use? |
| 3 | AC1 | Amounts are shown as "+$3,200.00" in the table and "3200" in the CSV (no sign, no currency, no decimals). Which format should the export use? |
| 4 | AC3 | The Date header shows no sort indicator (Category and Amount show "↕"). Should Date show the same indicator? |
| 5 | AC3 | Records that share a date, category or amount (for example two "Jun 14, 2026" rows) have no defined tie order. Is any tie order required? |
| 6 | AC3 | Which direction should a first click on a new column use? The app sorts descending first. |
| 7 | AC3 | Is Account or Description meant to be sortable? The ticket names only Date, Category and Amount. |
| 8 | AC5 | The page shows numbered buttons, Previous and Next. Should there be first and last page controls? |
| 9 | AC7 | Is the range wording "Showing 1–10 of 18" the intended text? |
| 10 | AC8 | Does the CSV always export all records (as observed), or only the filtered or sorted view? Does the CSV order always follow the current table sort? The observed download matched the current sort, but only one sort was tested. |
| 11 | AC8 | Should the file name be `transactions.csv`? |
| 12 | All | Which page or screen is the transaction list meant to be on? The app's Transactions page is `/bank/transactions`. |

## Not covered by the ticket

- A search box (`all-txn-search-input`), an account filter (`all-txn-account-select`, value "all") and a type filter (`all-txn-type-filter`: All, Credits, Debits) are on the same page. No criterion names them.
- The Dashboard's "Recent Transactions" table (5 rows, "View all" link) is a separate list. No criterion names it.
- Empty state (no transactions) and a single-page result (18 records is the only data set observed).
- Sort, page and filter state after a reload or navigation away and back.
- Narrow (mobile) layout of the table and the pagination controls.
- Behavior of the sort and pagination controls with keyboard only.
