# Jira SB-10 - Ticket context

- Source: https://amantestlab16.atlassian.net/browse/SB-10
- Type: Story / Status: To Do / Priority: Medium / Labels: none / Components: none
- Assignee: none / Reporter: Aman Kumar
- Fetched: 2026-12-08 22:45 IST
- Confluence pages followed: none
- Confluence pages not readable: none

## Summary

Search and Filter Transactions

## Description (as written)

**As a** user,
**I want** to search and filter transactions by description, account, and transaction type,
**So that** I can quickly find specific transactions across my accounts.

## Acceptance criteria

1. User should be able to search transactions using the description search field.
2. Search results should dynamically display transactions matching the entered description.
3. User should be able to filter transactions by account using the Account dropdown.
4. User should be able to filter transactions by type: All, Credits, or Debits.
5. Multiple filters should work together to display matching transactions.
6. If no transactions match the search criteria, an appropriate no-results message should be displayed.
7. Clearing the search and resetting filters should display all transactions.

## Business rules and values

- Search field: matches transactions by description.
- Account filter: an "Account" dropdown, filters by account.
- Type filter: exactly three options named in the ticket: All, Credits, Debits.
- Filters combine (AND semantics are implied by criterion 5, "work together to display matching transactions"; the ticket does not state the combination rule explicitly).
- No-results case: an "appropriate" message, the exact text is not specified.
- Reset: clearing the search and resetting filters shows all transactions. The ticket does not name the reset control.

## Roles and permitted actions

- User (only role named): search by description, filter by account, filter by type, combine filters, clear and reset.

## Messages named in the ticket

- None with exact text. Criterion 6 says "an appropriate no-results message" without wording.

## Comments (author, date, text)

- None (0 comments).

## Linked Confluence content (per page: title, key points, quoted rules)

- None linked.

## Linked issues and attachments

- Linked issues: none.
- Attachments: none.

## Open questions and conflicts

1. Exact no-results message text is not specified (criterion 6, "appropriate").
2. "Dynamically display" (criterion 2): does the list update on each keystroke, or on submit/Enter? Debounce timing is not stated.
3. Does the description search match partial text, or whole words only? Case sensitivity is not stated.
4. The Account dropdown: which accounts appear, and does it include an "All accounts" option? The ticket does not say how "no account filter" is selected.
5. Criterion 4 names "All" for type; it is not stated whether "All" is the default on page load.
6. Criterion 5: the combination rule (all filters must match) is implied but not explicit; the sort order of results is not specified.
7. Criterion 7: "resetting filters" has no named control. It is not stated whether clearing the search resets the account and type filters too.
8. The ticket does not say which page hosts transactions (the ticket is silent on the location; the app mapping step should identify it).
9. Status is To Do with no comments, so the ticket is not yet clarified by the product owner. Questions 1 to 7 should go to the product owner before automation.
