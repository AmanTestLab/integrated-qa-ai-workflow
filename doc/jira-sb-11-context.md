# Jira SB-11 - Ticket context

- Source: https://amantestlab16.atlassian.net/browse/SB-11
- Type: Story / Status: To Do / Priority: Medium / Labels: none / Components: none
- Reporter: Aman Kumar / Assignee: unassigned
- Created: 2026-12-08 21:42 +0530 / Updated: 2026-12-08 21:43 +0530
- Fetched: 2026-12-09
- Confluence pages followed: none
- Confluence pages not readable: none
- Comments read: 0
- Linked issues: none. Attachments: none.

## Summary

View, Sort, Paginate and Export Transactions

## Description (as written)

**As a** user,
**I want** to view, sort, navigate, and download my transaction history,
**So that** I can review and maintain a record of my financial activities.

**Acceptance Criteria:**

1. Transactions should be displayed in a table with the following columns:
    * Date
    * Account
    * Description
    * Category
    * Amount
2. Transactions should be sorted by date in descending order by default.
3. User should be able to sort transactions by Date, Category, and Amount in ascending or descending order.
4. The transaction list should display 10 records per page by default.
5. User should be able to navigate between pages using pagination controls.
6. The current page should be visually highlighted.
7. The total number of transactions and currently displayed record range should be shown.
8. Clicking the Download CSV button should download the transaction data in CSV format.

## Acceptance criteria

Eight criteria, numbered 1 to 8 in the ticket, quoted above exactly. Criteria 1 to 8 are the only ones the ticket defines.

## Business rules and values

- Default sort: Date, descending (criterion 2).
- Sortable columns: Date, Category, Amount, each in ascending or descending order (criterion 3). Account and Description are not named as sortable.
- Page size: 10 records per page by default (criterion 4). The ticket does not say whether the page size can change.
- Record range display: total count plus the displayed range (criterion 7). The ticket gives no format for this text.
- Export: Download CSV button, CSV format (criterion 8). The ticket does not say which rows are exported (all, filtered, or current page).

## Roles and permitted actions

- "user" (unnamed role in the ticket): view, sort, navigate pages, and download the transaction history. No other roles are named.

## Messages named in the ticket

None. The ticket names no error, empty-state or validation messages.

## Comments (author, date, text)

None. The ticket has no comments.

## Linked Confluence content (per page: title, key points, quoted rules)

None. The ticket links no Confluence pages.

## Linked issues and attachments

None.

## Open questions and conflicts

1. Date format and time zone for the Date column are not stated.
2. Account column: the ticket does not say what it shows (account name, number, or masked number), or whether it appears when the user has only one account.
3. Category values: the ticket does not list the categories, so sort order for Category (alphabetical assumed) is not defined.
4. Amount display: sign convention (debits negative or positive), currency symbol, and decimal places are not stated.
5. Sort tie-breaking: the order of records with the same date, category or amount is not defined.
6. Sort scope: it is not stated whether sorting applies to the whole transaction set or only the current page.
7. Pagination controls: the ticket does not say which controls (Previous/Next, page numbers, first/last), how many page numbers are shown, or what happens at the first and last page.
8. Record range text: exact wording and format (for example "Showing 1-10 of 42") are not defined.
9. CSV export: the file name, the column set and order (whether it matches the table columns), the date and amount formats, and whether the export covers all transactions or only the current view are not defined.
10. Empty state: behaviour when the user has no transactions is not defined.
11. Sort or page state after reload or navigation is not defined.
12. Mobile or narrow-viewport layout is not defined.
13. The ticket does not name the screen or URL where the transaction list lives. The app mapping step must find it.
