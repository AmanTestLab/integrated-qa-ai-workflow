# Jira SB-6 - App Mapping

- Context: doc/jira-sb-6-context.md
- Generated: 2026-12-02 13:40 Asia/Kolkata
- Tooling: playwright-test MCP server (seed: `seed/seed.spec.ts`, project `seed`)
- Result: as required 6, differently 1, not present 0, not observable 1
- User clarifications: View All should open `/bank/transaction`; the empty-state text should be `No transaction found`.

## Criteria

| AC | Criterion (as written) | Page / route | Status |
|---|---|---|---|
| AC1 | The Recent Transactions section should be displayed on the dashboard. | `/bank/dashboard` | Behaves as required |
| AC2 | The transaction table should display the following columns: Date, Description, Category, Amount. | `/bank/dashboard` | Behaves as required |
| AC3 | Each transaction should display its corresponding transaction date, description, category, and amount. | `/bank/dashboard` | Behaves as required |
| AC4 | Income transactions should be visually distinguishable from expense transactions. | `/bank/dashboard` | Behaves as required |
| AC5 | Transaction amounts should display the appropriate positive (+) or negative (-) sign. | `/bank/dashboard` | Behaves as required |
| AC6 | Transaction categories should be displayed with their corresponding labels. | `/bank/dashboard` | Behaves as required |
| AC7 | The View All option should navigate the user to the complete transaction history. | `/bank/dashboard` → `/bank/accounts`; requested `/bank/transaction` returns 404 | Behaves differently |
| AC8 | If no transactions are available, an appropriate empty-state message should be displayed. | `/bank/dashboard` | Not observable here |

## Details

### AC1 Recent transactions section

- Criterion: "The Recent Transactions section should be displayed on the dashboard."
- Page: `/bank/dashboard`
- Controls: region "Recent transactions"; heading "Recent Transactions"; table `data-testid="recent-transactions-table"`.
- Steps done: Opened the dashboard from the seed session.
- Observed: The Recent Transactions section and table are visible.
- Network: `GET /api/auth/get-session` returned 200; no transaction API request was observed. The project documents browser-held app state.
- Console: no errors.
- Status: Behaves as required; the section is present.

### AC2 Table columns

- Criterion: "The transaction table should display the following columns: Date, Description, Category, Amount."
- Page: `/bank/dashboard`
- Controls: table `data-testid="recent-transactions-table"`; column headers Date, Description, Category, Amount.
- Steps done: Read the table header row.
- Observed: All four required column headers appear in the requested order.
- Network: Same dashboard session check only; no transaction API request observed.
- Console: no errors.
- Status: Behaves as required.

### AC3 Transaction details

- Criterion: "Each transaction should display its corresponding transaction date, description, category, and amount."
- Page: `/bank/dashboard`
- Controls: rows `data-testid="recent-txn-row"`; date `data-testid="recent-txn-date"`; description `data-testid="recent-txn-description"`.
- Steps done: Read all five visible transaction rows.
- Observed: Each row includes date, description, category, and amount. Examples include "Jun 22, 2026 / Direct Deposit — ACME Corp / Income / +$3,200.00" and "Jun 21, 2026 / Whole Foods Market / Groceries / -$87.43".
- Network: No transaction API request observed; transaction data is rendered in the page.
- Console: no errors.
- Status: Behaves as required for the visible transactions.

### AC4 Income and expense distinction

- Criterion: "Income transactions should be visually distinguishable from expense transactions."
- Page: `/bank/dashboard`
- Controls: amount cell in each `data-testid="recent-txn-row"`.
- Steps done: Compared rendered amount-cell classes for one income row and four expense rows.
- Observed: Income amount `+$3,200.00` uses `text-emerald-600 dark:text-emerald-400`; expense amounts use `text-slate-900 dark:text-white`.
- Network: No transaction API request observed.
- Console: no errors.
- Status: Behaves as required; income uses a different text color from expenses.

### AC5 Amount signs

- Criterion: "Transaction amounts should display the appropriate positive (+) or negative (-) sign."
- Page: `/bank/dashboard`
- Controls: amount cells in `data-testid="recent-txn-row"`.
- Steps done: Read the visible income and expense amounts.
- Observed: Income is `+$3,200.00`; the four expenses begin with `-` (including `-$87.43`, `-$124.50`, `-$56.99`, and `-$18.75`).
- Network: No transaction API request observed.
- Console: no errors.
- Status: Behaves as required for the visible transactions.

### AC6 Category labels

- Criterion: "Transaction categories should be displayed with their corresponding labels."
- Page: `/bank/dashboard`
- Controls: category badge in each `data-testid="recent-txn-row"`.
- Steps done: Read category text and `data-category-label` for visible rows.
- Observed: Labels include Income, Groceries, Utilities, Shopping, and Transport; each badge's `data-category-label` matches its visible text.
- Network: No transaction API request observed.
- Console: no errors.
- Status: Behaves as required for the visible transactions.

### AC7 View all navigation

- Criterion: "The View All option should navigate the user to the complete transaction history."
- Page: `/bank/dashboard` → `/bank/accounts`
- Controls: link `data-testid="view-all-transactions-btn"`, accessible name "View all".
- Steps done: Clicked View all.
- Observed: The browser navigated to `/bank/accounts`. The app's Main navigation separately exposes a Transactions link to `/bank/transactions`. Direct navigation to the user-specified `/bank/transaction` returned HTTP 404; `/bank/transactions` loaded the complete history ("Transactions", "All activity across your accounts", 18 total rows, with the first 10 displayed).
- Network: The request list showed the session check only; no transaction API request observed.
- Console: the singular route emitted `Failed to load resource: the server responded with a status of 404 ()`.
- Status: Behaves differently; the dashboard control opens Accounts, and the requested singular route is not implemented. The existing history route is plural.

### AC8 Empty state

- Criterion: "If no transactions are available, an appropriate empty-state message should be displayed."
- Page: `/bank/dashboard`
- Controls: transaction table `data-testid="recent-transactions-table"`.
- Steps done: Viewed the seeded state, which contains five transactions. Did not clear or reset browser-held transaction data.
- Observed: A non-destructive search for `zz-no-match-sb6` on `/bank/transactions` showed "No transactions match your filters." This is a filtered zero-result state, not a ledger with no transactions. The user specified `No transaction found` for the actual empty-ledger state, which could not be observed safely without resetting transaction data.
- Network: No transaction API request observed.
- Console: no errors.
- Status: Not observable here for an empty ledger. The user supplied the expected exact message `No transaction found`; the similar filtered-results message observed in the app differs.

## Questions for the product owner

- None blocking scenario design. The user clarified the target route and empty-state message. The ticket does not prescribe a recent-row count or ordering; the current dashboard shows five rows, newest first.

## Not covered by the ticket

- The dashboard currently displays five rows, newest visible date first (Jun 22, 2026 through Jun 18, 2026); the ticket does not define row count or sorting.
- The ticket does not define date format, currency/decimal format, or category-color rules.
- Only the standard logged-in user was observed.
