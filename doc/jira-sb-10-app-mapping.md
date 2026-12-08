# Jira SB-10 - App Mapping

- Context: doc/jira-sb-10-context.md
- Generated: 2026-12-08 IST (run time not recorded)
- Tooling: Playwright CLI (`npx playwright cli -s=qa`) from the saved seed session (`.auth/standard.json`), viewport 1680x906. The session loaded; no fallback was needed.
- Result: as required 7, differently 0, not present 0, not observable 0

## Criteria

| AC | Criterion (as written) | Page / route | Status |
|---|---|---|---|
| AC1 | User should be able to search transactions using the description search field. | `/bank/transactions` | Behaves as required |
| AC2 | Search results should dynamically display transactions matching the entered description. | `/bank/transactions` | Behaves as required |
| AC3 | User should be able to filter transactions by account using the Account dropdown. | `/bank/transactions` | Behaves as required |
| AC4 | User should be able to filter transactions by type: All, Credits, or Debits. | `/bank/transactions` | Behaves as required |
| AC5 | Multiple filters should work together to display matching transactions. | `/bank/transactions` | Behaves as required |
| AC6 | If no transactions match the search criteria, an appropriate no-results message should be displayed. | `/bank/transactions` | Behaves as required |
| AC7 | Clearing the search and resetting filters should display all transactions. | `/bank/transactions` | Behaves as required |

## Details

### AC1 Description search field
- Criterion: "User should be able to search transactions using the description search field."
- Page: `/bank/transactions`, sidebar link "Transactions".
- Controls: Search textbox, placeholder "Search description…" | `getByRole('textbox', { name: 'Search' })` or `getByPlaceholder('Search description…')`
- Steps done: filled "Uber" in the search field; then "zzzz-none"; then cleared it.
- Observed: "Uber" left one row (Jun 18, 2026, Everyday Checking, Uber, Transport, -$18.75). "Showing 1–1 of 1".
- Network: client-side only
- Console: none
- Status: Behaves as required, because the field filters the table by its text.

### AC2 Dynamic results
- Criterion: "Search results should dynamically display transactions matching the entered description."
- Page: `/bank/transactions`
- Controls: the same search field; results in table "All account transactions" (rows under `tbody`); pagination nav "Transaction pagination".
- Steps done: filled "Uber", "uber" (lower case), "Ube" (partial), and typed "Net" one key at a time with the keyboard.
- Observed: "Uber" and "uber" each return 1 row. "Ube" returns 1 row. Typed "Net" returns 1 row (Netflix Subscription, Jun 15, 2026). No submit control is on the page; results update on input.
- Network: client-side only
- Console: none
- Status: Behaves as required, because results update as the description is entered. Matching is case-insensitive and partial (observed), which the ticket does not state; see question 2.

### AC3 Account dropdown
- Criterion: "User should be able to filter transactions by account using the Account dropdown."
- Page: `/bank/transactions`
- Controls: Account combobox, name "Account", value "all" by default | `getByRole('combobox', { name: 'Account' })`; options (role option) "All accounts", "Everyday Checking", "High-Yield Savings".
- Steps done: opened the dropdown, read the options, selected "Everyday Checking".
- Observed: "Everyday Checking" left 12 rows (page 1 of 2, "Showing 1–10 of 12"), all with Account "Everyday Checking".
- Network: client-side only
- Console: none
- Status: Behaves as required, because the dropdown filters the table to the chosen account. The trigger then displays the raw account ID "acc-checking-1" rather than the name; the criterion does not cover this text (see question 3).

### AC4 Type filter
- Criterion: "User should be able to filter transactions by type: All, Credits, or Debits."
- Page: `/bank/transactions`
- Controls: type group "Filter by transaction type" | `getByRole('group', { name: 'Filter by transaction type' })`; buttons "All" (default pressed), "Credits", "Debits" (role button, `aria-pressed`).
- Steps done: clicked "Credits" and "Debits" with no search or account filter; clicked "All" to reset.
- Observed: "Credits" gave 3 rows, all Income or Transfer with a "+" amount ("Showing 1–3 of 3"). "Debits" gave 9 rows, all "-" amounts ("Showing 1–9 of 9"). "All" gave 18 rows ("Showing 1–10 of 18").
- Network: client-side only
- Console: none
- Status: Behaves as required, because each option filters by sign of the amount and the pressed state moves to the selected option.

### AC5 Combined filters
- Criterion: "Multiple filters should work together to display matching transactions."
- Page: `/bank/transactions`
- Steps done: account "Everyday Checking" + type "Credits" + search "Direct"; then search "Uber" with the same two filters.
- Observed: account + Credits gave 3 rows. Adding search "Direct" gave 1 row (Jun 22, 2026, Direct Deposit — ACME Corp, +$3,200.00). Changing search to "Uber" gave the no-results message (see AC6).
- Network: client-side only
- Console: none
- Status: Behaves as required, because the filters combine (AND) to narrow the table.

### AC6 No-results message
- Criterion: "If no transactions match the search criteria, an appropriate no-results message should be displayed."
- Page: `/bank/transactions`
- Steps done: search "zzzz-none" with type All and account All; search "Uber" with Everyday Checking + Credits.
- Observed: table body shows "No transactions match your filters." Pagination shows "No transactions" in place of "Showing …". The page keeps the filter controls visible.
- Network: client-side only
- Console: none
- Status: Behaves as required, because a no-results message is shown with exact text. The ticket does not name the text; the expected wording must be confirmed (see question 1).

### AC7 Clear search and reset filters
- Criterion: "Clearing the search and resetting filters should display all transactions."
- Page: `/bank/transactions`
- Controls: no single reset control is in the filter region. Reset is done by clearing the search field, clicking "All" in the type group and choosing "All accounts" in the Account dropdown.
- Steps done: cleared the search field with an empty value (with no other filter), then set Debits, then reset type to All and account to "All accounts" (search still empty).
- Observed: cleared search, no other filter: "Showing 1–10 of 18", page 1 of 2. After reset: type "All" pressed, account "all", search empty, 10 rows on page 1, "Showing 1–10 of 18".
- Network: client-side only
- Console: none
- Status: Behaves as required, because clearing the filters restores the full list of 18. There is no single "reset all" control in the app (see question 4).

## Questions for the product owner
| # | AC | Question |
|---|---|---|
| 1 | AC6 | What exact text should the no-results message show? The app shows "No transactions match your filters." in the table and "No transactions" in the pagination. Should both stay? |
| 2 | AC2 | Is the description search meant to be case-insensitive and partial (as observed: "uber" and "Ube" match "Uber")? Should it match descriptions only, or also account and category? |
| 3 | AC3 | After selecting an account, the Account dropdown shows the raw ID ("acc-checking-1") instead of "Everyday Checking". Is that the intended label? |
| 4 | AC7 | Should there be one "Reset filters" control? The app has none; reset is manual (clear search, set type All, set account All). |
| 5 | AC4 | Which type option should be the default on load? The app defaults to "All". Confirm. |
| 6 | Scope | "across my accounts": the Account dropdown lists only the user's two accounts (Everyday Checking, High-Yield Savings). Confirm that this is the full set. |

## Not covered by the ticket
- Pagination: the list is 10 rows per page. Filtered results of more than 10 rows span pages; the ticket does not say whether filters reset the page number.
- Sorting: the Date, Category and Amount headers are sortable. Sorting while filtered is not in the ticket.
- Filters after a page reload: not checked. The ticket does not say whether filter state persists.
- "Download CSV": does it export the filtered rows or all rows? Not in the ticket.
