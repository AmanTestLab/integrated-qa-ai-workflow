# Jira SB-10 - Ticket context

- Source: https://amantestlab16.atlassian.net/browse/SB-10
- Type: Story / Status: To Do / Priority: Medium / Labels: none / Components: none
- Summary: Search and Filter Transactions
- Reporter: Aman Kumar (creator), Assignee: unassigned
- Created: 2026-12-08 21:42 (+05:30), Updated: 2026-12-08 21:42 (+05:30)
- Fetched: 2026-12-08 (all fields, markdown)
- Confluence pages followed: none
- Confluence pages not readable: none

## Summary

Search and Filter Transactions

## Description (as written)

**As a** user,
**I want** to search and filter transactions by description, account, and transaction type,
**So that** I can quickly find specific transactions across my accounts.

**Acceptance Criteria:**

1. User should be able to search transactions using the description search field.
2. Search results should dynamically display transactions matching the entered description.
3. User should be able to filter transactions by account using the Account dropdown.
4. User should be able to filter transactions by type: All, Credits, or Debits.
5. Multiple filters should work together to display matching transactions.
6. If no transactions match the search criteria, an appropriate no-results message should be displayed.
7. Clearing the search and resetting filters should display all transactions.

## Acceptance criteria

Exactly as written in the description:

- AC1: User should be able to search transactions using the description search field.
- AC2: Search results should dynamically display transactions matching the entered description.
- AC3: User should be able to filter transactions by account using the Account dropdown.
- AC4: User should be able to filter transactions by type: All, Credits, or Debits.
- AC5: Multiple filters should work together to display matching transactions.
- AC6: If no transactions match the search criteria, an appropriate no-results message should be displayed.
- AC7: Clearing the search and resetting filters should display all transactions.

## Business rules and values

- Search field: matches on transaction description (the ticket names "description" as the search target).
- Account dropdown: filters by account. The ticket does not name the account values.
- Type filter: exactly three options, "All", "Credits", "Debits".
- Filters combine (AC5). The ticket does not say whether combination is AND across all filters.
- Reset: clearing the search and resetting filters restores the full list (AC7).
- No numeric limits, fees, date rules or status values are named.

## Roles and permitted actions

- "user" (single role, not further defined). Actions: search by description, filter by account, filter by type, combine filters, clear search and reset filters.

## Messages named in the ticket

- No exact text given. AC6 requires "an appropriate no-results message" when nothing matches. The wording is not specified.

## Comments (author, date, text)

None. The ticket has 0 comments.

## Linked Confluence content (per page: title, key points, quoted rules)

None linked.

## Linked issues and attachments

- Linked issues: none.
- Attachments: none.

## Open questions and conflicts

1. Matching rule for the description search: substring or whole word? Case-sensitive or case-insensitive? Does it match partial words?
2. "Dynamically display": is the list updated on each keystroke, or after a debounce or a button press? AC2 does not say.
3. Account dropdown: which accounts are listed, and is there an "All accounts" option? What is the default value?
4. Type filter default: is "All" selected on load? AC4 names the options but not the default.
5. AC5: when search, account and type filters are all applied, is the result the intersection? Is there any case where filters conflict?
6. AC6: the no-results message text and where it appears (in the list area?) are not specified.
7. AC7: "resetting filters" is not defined. Is there a reset control, or does clearing each control count? What is the reset state of the account dropdown?
8. Scope: does search and filter apply only to the currently visible list, or to all transactions across all accounts when no account is selected?
9. Sort order and pagination of results, if any, are not mentioned.
10. No conflicts between the description and any comment (there are no comments).
