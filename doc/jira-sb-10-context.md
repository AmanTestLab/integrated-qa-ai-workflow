# Jira SB-10 - Ticket context

- Source: https://amantestlab16.atlassian.net/browse/SB-10
- Type: Story / Status: To Do / Priority: Medium / Labels: none / Components: none
- Assignee: none / Reporter: Aman Kumar
- Created: 2026-12-08 21:42 (+05:30) / Updated: 2026-12-08 22:27 (+05:30)
- Fetched: 2026-12-08
- Confluence pages followed: none
- Confluence pages not readable: none

## Summary

Search and Filter Transactions

## Description (as written)

> **As a** user,
> **I want** to search and filter transactions by description, account, and transaction type,
> **So that** I can quickly find specific transactions across my accounts.

## Acceptance criteria

1. User should be able to search transactions using the description search field.
2. Search results should dynamically display transactions matching the entered description.
3. User should be able to filter transactions by account using the Account dropdown.
4. User should be able to filter transactions by type: All, Credits, or Debits.
5. Multiple filters should work together to display matching transactions.
6. If no transactions match the search criteria, an appropriate no-results message should be displayed.
7. Clearing the search and resetting filters should display all transactions.

## Business rules and values

None stated beyond the acceptance criteria. Named values:
- Account dropdown: filters by account (its options are not listed in the ticket; see the app mapping).
- Transaction type values: `All`, `Credits`, `Debits`.
- Search: matches the entered description; matching is dynamic (updates as the user types or searches, per criterion 2).

## Roles and permitted actions

- User (the only role named): search by description, filter by account, filter by type, combine filters, clear search and reset filters.

## Messages named in the ticket

- No-results message (criterion 6): the ticket says only "an appropriate no-results message". No exact text is given.

## Comments (author, date, text)

None (0 comments).

## Linked Confluence content (per page: title, key points, quoted rules)

None.

## Linked issues and attachments

- Linked issues: none
- Attachments: none

## Open questions and conflicts

1. Criterion 2 says results "dynamically display" matches. It does not say whether this happens on each keystroke or on submit. The app mapping should confirm the actual trigger.
2. Criterion 6 names no exact no-results text. Expected wording must come from the app or the product owner.
3. Criterion 3 does not list the account options. Expected options (and whether an "All accounts" option exists) are not stated.
4. Criterion 4 names the type options `All`, `Credits`, `Debits`. Whether `All` is the default is not stated.
5. Criterion 5 does not say whether the description search is case-sensitive or whether it matches partial text.
6. Criterion 7 says "clearing the search and resetting filters" shows all transactions. It does not say what the reset control is called or where it sits.
7. Scope of "across my accounts": not stated whether it includes accounts the user cannot see.
