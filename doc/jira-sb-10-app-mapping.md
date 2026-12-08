# Jira SB-10 - App Mapping

- Context: doc/jira-sb-10-context.md
- Generated: 2026-12-08 22:50 IST
- Tooling: Playwright CLI from the saved seed session (.auth/standard.json), signed in as standard_user, viewport from VIEWPORT. Exploration report (doc/securebank-exploration.md) not present, so the page was read directly.
- Result: as required 7, differently 0, not present 0, not observable 0

## Criteria
| AC | Criterion (as written) | Page / route | Status |
|---|---|---|---|
| AC1 | User should be able to search transactions using the description search field. | /bank/transactions | Behaves as required |
| AC2 | Search results should dynamically display transactions matching the entered description. | /bank/transactions | Behaves as required |
| AC3 | User should be able to filter transactions by account using the Account dropdown. | /bank/transactions | Behaves as required |
| AC4 | User should be able to filter transactions by type: All, Credits, or Debits. | /bank/transactions | Behaves as required |
| AC5 | Multiple filters should work together to display matching transactions. | /bank/transactions | Behaves as required |
| AC6 | If no transactions match the search criteria, an appropriate no-results message should be displayed. | /bank/transactions | Behaves as required |
| AC7 | Clearing the search and resetting filters should display all transactions. | /bank/transactions | Behaves as required |

## Details

### AC1 Search by description
- Criterion: "User should be able to search transactions using the description search field."
- Page: /bank/transactions (sidebar link "Transactions")
- Controls:
  - Search field: textbox "Search", placeholder "Search description…" | `[data-testid=all-txn-search-input]`
  - Filter bar: `[data-testid=all-transactions-filter-bar]`, region "Transaction filters"
- Steps done: With Account "Everyday Checking" and Type "Debits" already set (from AC3 and AC4), typed "uber" into the search field, no submit. Not tried with the default filters.
- Observed: One row, "Jun 18, 2026 | Everyday Checking | Uber | Transport | -$18.75"; info "Showing 1–1 of 1".
- Network: client-side only (the only app request on the page is GET /api/auth/get-session at page load).
- Console: none (0 errors, 0 warnings).
- Status: Behaves as required, because the field exists and filters the list to the matching description.

### AC2 Dynamic results
- Criterion: "Search results should dynamically display transactions matching the entered description."
- Page: /bank/transactions
- Controls: `[data-testid=all-txn-search-input]`, rows `[data-testid=all-txn-row]`, count `[data-testid=all-txn-pagination-info]`
- Steps done: Filled "uber" (one input event, no submit). Then, with Credits selected, filled "a". Cleared the field.
- Observed: The list updated without submitting: "uber" gave 1 row; "a" with Credits gave 3 rows ("Direct Deposit — ACME Corp", "Transfer from Savings", "Freelance Payment — Design Work"). Matching is case-insensitive ("uber" matched "Uber") and substring ("a" matched several descriptions).
- Network: client-side only.
- Console: none.
- Status: Behaves as required, because results update from the entered text. Per-keystroke timing was not checked separately (the input was filled in one step), so debounce behavior is a question below.

### AC3 Account dropdown
- Criterion: "User should be able to filter transactions by account using the Account dropdown."
- Page: /bank/transactions
- Controls: Account combobox "Account" | `[data-testid=all-txn-account-select]`. Options, from the open listbox: "All accounts" (default, selected), "Everyday Checking", "High-Yield Savings".
- Steps done: Opened the dropdown, chose "Everyday Checking", then "All accounts" again.
- Observed: With "Everyday Checking", 12 rows, all "Everyday Checking" ("Showing 1–10 of 12"). With "All accounts", 18 rows ("Showing 1–10 of 18"), including the "High-Yield Savings" row "Interest Payment". High-Yield Savings was not selected itself.
- Network: client-side only.
- Console: none.
- Status: Behaves as required.

### AC4 Type filter
- Criterion: "User should be able to filter transactions by type: All, Credits, or Debits."
- Page: /bank/transactions
- Controls: group "Filter by transaction type" | `[data-testid=all-txn-type-filter]`; buttons "All" (pressed by default), "Credits", "Debits" (`getByRole('button', { name: ... })`).
- Steps done: Chose "Debits" (with account Everyday Checking), then "Credits" (with account Everyday Checking, search empty), then "All".
- Observed: Credits gave 3 rows, all positive amounts ("+$3,200.00", "+$500.00", "+$850.00"). Debits with Everyday Checking gave 9 rows, all negative amounts. All gave the full list (18 with All accounts).
- Network: client-side only.
- Console: none.
- Status: Behaves as required.

### AC5 Combined filters
- Criterion: "Multiple filters should work together to display matching transactions."
- Page: /bank/transactions
- Steps done:
  1. Account "Everyday Checking" + type "Debits": 9 rows.
  2. Account "Everyday Checking" + type "Debits" + search "uber": 1 row ("Uber", -$18.75).
  3. Account "Everyday Checking" + type "Credits" + search "a": 3 rows.
- Observed: Each result is the intersection of the three filters. The Debits row count drops from 9 to 1 when the search "uber" is added.
- Network: client-side only.
- Console: none.
- Status: Behaves as required.

### AC6 No-results message
- Criterion: "If no transactions match the search criteria, an appropriate no-results message should be displayed."
- Page: /bank/transactions
- Steps done: Account "Everyday Checking", type "Debits", search "zzzz-nomatch".
- Observed: 0 rows. Table body text: "No transactions match your filters." Pagination info: "No transactions".
- Network: client-side only.
- Console: none.
- Status: Behaves as required. The ticket does not give the wording, so the observed text is the only reference; see question 1.

### AC7 Clear search and reset
- Criterion: "Clearing the search and resetting filters should display all transactions."
- Page: /bank/transactions
- Controls: no reset control exists on the page. Reset means setting type to "All", account to "All accounts", and emptying the search field.
- Steps done: With Credits and search "a" applied, cleared the search: 3 Credits rows remained. Then set "All", "All accounts" and emptied the search.
- Observed: After the three resets, 18 rows ("Showing 1–10 of 18", page 1 of 2, pagination "Next page" enabled). Clearing only the search keeps the other filters in place.
- Network: client-side only.
- Console: none.
- Status: Behaves as required, because all transactions are shown once the three filters are cleared. The ticket does not name a reset control; see question 3.

## Questions for the product owner
| # | AC | Question |
|---|---|---|
| 1 | AC6 | Is "No transactions match your filters." the intended no-results message? The ticket says only "an appropriate" message. |
| 2 | AC1, AC2 | Should search match any part of a description and ignore case, as observed ("a" matched several descriptions; "uber" matched "Uber")? Should it also match account names, categories or amounts? |
| 3 | AC7 | Should the page have a single "Reset filters" control? Currently the user resets by setting All, All accounts and an empty search. |
| 4 | AC2 | Should results update on each keystroke, or after a short pause (debounce)? The ticket does not say; the observed update was from a single input event. |
| 5 | AC5 | When a filter changes while on a later page, which page should be shown? Not checked in this run. |
| 6 | AC3 | Should "All accounts" be the default when the page loads? Currently it is. |

## Not covered by the ticket
- Pagination with filters applied (page 2 of a filtered list, the "Next page" control).
- Sorting by the Category and Amount column headers, and by Date, while filtered.
- "Download CSV" (`[data-testid=download-all-transactions-btn]`): whether it exports the filtered rows or all rows.
- Filtering by the High-Yield Savings account (only its row was seen in the All accounts list).
- Search with no result for a different account, and an empty account with no transactions.
- Filters after navigating away and back (whether they persist).
- Mobile layout (the mobile menu button is present) and dark mode.
- Keyboard-only use of the type buttons and the dropdown.
