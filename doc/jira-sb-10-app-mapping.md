# Jira SB-10 - App Mapping

- Context: doc/jira-sb-10-context.md
- Generated: 2026-12-08 21:48 IST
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
- Page: `/bank/transactions`, reached from the sidebar (`sidebar-link-transactions`) and the dashboard quick action "Transactions".
- Controls:
  - Filter bar | `getByTestId('all-transactions-filter-bar')`
  - Search input, placeholder "Search description…" | `getByTestId('all-txn-search-input')` (role textbox, name "Search")
- Steps done: loaded the seed session, opened `/bank/transactions`, listed test IDs, typed "Uber", "uber", "zzzz", "Ub", then cleared the field.
- Observed:
  - "Uber" shows 1 row: "Uber". "uber" shows the same row (case-insensitive).
  - "Ub" shows 2 rows: "Uber" and "Netflix Subscription" (substring match, not whole word).
  - Searching "Groceries", "Income" or "Everyday" (category or account names) shows "No transactions". Search matches the description only.
  - Clearing the field restores 10 of 18 rows ("Showing 1–10 of 18").
- Network: client-side only (no request on search)
- Console: none
- Status: Behaves as required, because the search field matches the entered text against the transaction description.

### AC2 Dynamic result display
- Criterion: "Search results should dynamically display transactions matching the entered description."
- Page: `/bank/transactions`
- Controls: search input | `getByTestId('all-txn-search-input')`; rows | `getByTestId('all-txn-row')`; count | `getByTestId('all-txn-pagination-controls')`
- Steps done: filled the search field without pressing Enter or any button, then read the rows and count.
- Observed: the rows and the count changed as soon as the value was entered ("Showing 1–10 of 18" to "Showing 1–1 of 1" for "Uber").
- Network: client-side only
- Console: none
- Status: Behaves as required, because results update on input with no submit.
- Note: the check set the whole value at once. It did not measure per-keystroke updates or a debounce delay. The criterion does not require either.

### AC3 Account dropdown filter
- Criterion: "User should be able to filter transactions by account using the Account dropdown."
- Page: `/bank/transactions`
- Controls:
  - Account trigger | `getByTestId('all-txn-account-select')` (role combobox, name "Account")
  - Options | `getByTestId('all-txn-account-option')` (role option): "All accounts" (default), "Everyday Checking", "High-Yield Savings"
- Steps done: opened the dropdown, selected "High-Yield Savings", then "All accounts", then "Everyday Checking" (in the combined run).
- Observed:
  - "High-Yield Savings" shows 6 rows, all from that account (Interest Payment, Transfer to Checking, Monthly Savings Deposit), "Showing 1–6 of 6".
  - "All accounts" restores all 18 rows.
  - The trigger text after selection is the raw account ID: "acc-savings-1" for High-Yield Savings and "acc-checking-1" for Everyday Checking (the trigger shows "all" when no account is selected).
- Network: client-side only
- Console: none
- Status: Behaves as required, because selecting an account limits the list to that account's transactions.
- Separate finding: the trigger shows the raw account ID instead of the account name. The same behavior was seen on Send Money (SB-9 AC2). The criterion does not name what the trigger displays; see question 3.

### AC4 Type filter
- Criterion: "User should be able to filter transactions by type: All, Credits, or Debits."
- Page: `/bank/transactions`
- Controls: type group "Filter by transaction type" | `getByRole('group', { name: 'Filter by transaction type' })`; buttons "All" (pressed by default), "Credits", "Debits" | `getByRole('button', { name: ... })`
- Steps done: clicked "Debits", then "Credits", then "All".
- Observed:
  - "Debits" shows 10 rows, all negative amounts, "Showing 1–10 of 10".
  - "Credits" shows 8 rows, all positive amounts, "Showing 1–8 of 8".
  - "All" shows all 18 rows.
  - Exactly three options are shown: "All", "Credits", "Debits".
- Network: client-side only
- Console: none
- Status: Behaves as required, because the three options exist and each one filters the list to its type.

### AC5 Filters combined
- Criterion: "Multiple filters should work together to display matching transactions."
- Page: `/bank/transactions`
- Steps done: selected "Everyday Checking", "Credits", and typed "a" in the search field.
- Observed: 3 rows, "Showing 1–3 of 3": "Direct Deposit — ACME Corp" (+$3,200.00), "Transfer from Savings" (+$500.00), "Freelance Payment — Design Work" (+$850.00). Each contains "a", is a credit, and belongs to Everyday Checking. This is an intersection of all three filters.
- Also observed: changing a filter while on page 2 returns to page 1 ("Showing 1–10 of 16" after a search on page 2).
- Network: client-side only
- Console: none
- Status: Behaves as required, because the displayed rows match all active filters at once.

### AC6 No-results message
- Criterion: "If no transactions match the search criteria, an appropriate no-results message should be displayed."
- Page: `/bank/transactions`
- Controls: message | `getByTestId('no-all-transactions-message')` (a cell in the table body)
- Steps done: searched "zzzz" with the account and type filters at "All".
- Observed: "No transactions match your filters." is shown in the table body. The count line reads "No transactions".
- Network: client-side only
- Console: none
- Status: Behaves as required, because a message appears in the list area when nothing matches.
- Note: the wording is the app's own. The ticket does not name the text (see question 6).

### AC7 Clear and reset
- Criterion: "Clearing the search and resetting filters should display all transactions."
- Page: `/bank/transactions`
- Controls: search input | `getByTestId('all-txn-search-input')`; account trigger | `getByTestId('all-txn-account-select')`; "All" type button. No single reset control exists in the filter bar.
- Steps done: cleared the search; set the account to "All accounts" and the type to "All".
- Observed: with search empty, account "all" and type "All", "Showing 1–10 of 18" and page 2 shows 8 rows ("Showing 11–18 of 18").
- Network: client-side only
- Console: none
- Status: Behaves as required, because clearing each control restores the full list of 18 transactions.
- Note: there is no single reset button. The reset is done control by control (see question 7).

## Questions for the product owner
| # | AC | Question |
|---|---|---|
| 1 | AC1, AC2 | Should the description search match substrings (the app matches "Ub" to "Netflix Subscription") or whole words only? Should matching be case-insensitive (the app is case-insensitive)? |
| 2 | AC2 | Is an update on every keystroke expected, or is a debounce or a button press acceptable? The app updates on input. |
| 3 | AC3 | The Account trigger shows raw IDs ("acc-checking-1", "acc-savings-1") instead of account names, and "all" when no account is selected. Should it show the account name and an "All accounts" label instead? (Same issue as SB-9 AC2.) |
| 4 | AC4 | Should "All" be the default type on load? The app selects "All" by default. |
| 5 | AC5 | Is the intersection (AND) of all filters the intended result? The app combines filters as AND. |
| 6 | AC6 | Is the wording "No transactions match your filters." the required message? The ticket gives no text. Should the count line "No transactions" and the page control "1" stay visible when there are no results? |
| 7 | AC7 | Is a single "Reset filters" control required? Today reset is done by clearing the search, selecting "All accounts" and selecting "All". |
| 8 | AC1-AC7 | Should search and filters apply across all accounts when no account is selected? The app does that today. |
| 9 | AC2, AC5 | When a filter changes while on page 2, the app returns to page 1. Is that the intended behavior? |
| 10 | AC1-AC7 | What is the sort order of the results? The app lists the newest first by date. Should the ticket say so? |

## Not covered by the ticket
- Sorting: the Date, Category and Amount column headers are sortable (`all-txn-sort-date-header`, `all-txn-sort-category-header`, `all-txn-sort-amount-header`). The ticket does not mention sorting.
- Pagination: 18 transactions over 2 pages (10 per page). The ticket does not mention pagination.
- Search with leading or trailing spaces, special characters, or very long text: not tested.
- Account filter on the second account's transactions when the account has no rows of a given type: not tested beyond the cases above.
- Download CSV: the button is present (`download-all-transactions-btn`); the ticket does not mention export.
- Filters after a page reload (state is not persisted in the URL): not tested.
