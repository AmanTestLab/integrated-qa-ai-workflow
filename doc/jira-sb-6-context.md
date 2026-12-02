# Jira SB-6 - Ticket context

- Source: https://amantestlab16.atlassian.net/browse/SB-6
- Type / status / priority / labels / components: Story / To Do / Medium / none / none
- Fetched: 2026-12-02
- Confluence pages followed: none
- Confluence pages not readable: none

## Summary

View Recent Transactions

## Description (as written)

**As a** logged-in banking customer,<br>
**I want** to view my recent account transactions on the dashboard,<br>
**So that** I can quickly track my recent financial activities.

## Acceptance criteria

1. The Recent Transactions section should be displayed on the dashboard.
2. The transaction table should display the following columns: Date, Description, Category, Amount.
3. Each transaction should display its corresponding transaction date, description, category, and amount.
4. Income transactions should be visually distinguishable from expense transactions.
5. Transaction amounts should display the appropriate positive (+) or negative (-) sign.
6. Transaction categories should be displayed with their corresponding labels.
7. The View All option should navigate the user to the complete transaction history.
8. If no transactions are available, an appropriate empty-state message should be displayed.

## Business rules and values

- Income and expense rows must be distinguishable and use the corresponding positive or negative amount sign.
- No date format, category values, amount format, ordering, or empty-state wording is specified.

## Roles and permitted actions

- A logged-in banking customer can view recent transactions on the dashboard and navigate to the complete history.

## Messages named in the ticket

- None. The empty-state message is required but its wording is unspecified.

## Comments (author, date, text)

- None.

## Linked Confluence content

- None.

## Linked issues and attachments

- Linked issues: none.
- Attachments: none.

## Open questions and conflicts

- The user resolved the View All target and empty-state wording below. The live app does not currently implement the requested singular route.
- Date formatting, currency formatting, and recent-row count/order are not specified in the ticket; scenarios use observed display values without treating those details as requirements.

## User clarifications (2026-12-02)

- The dashboard View All destination should be `/bank/transaction` (singular).
- The empty-state message should be exactly `No transaction found`.
