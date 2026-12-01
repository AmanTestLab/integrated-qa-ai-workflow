# Jira SB-5 - Ticket context

- Source: https://amantestlab16.atlassian.net/browse/SB-5
- Type / status / priority / labels / components: Bug / To Do / Medium / none / none
- Created: 2026-12-01 23:39 (+05:30); updated: 2026-12-01 23:39 (+05:30); assignee: unassigned
- Fetched: 2026-12-01
- Confluence pages followed: none
- Confluence pages not readable: none

## Summary

Dashboard Overview and Quick Actions

## Description (as written)

> **As a** logged-in banking customer,
> **I want** to view my financial overview and available quick actions on the dashboard,
> **So that** I can monitor my financial position and quickly access common banking operations.

## Acceptance criteria

Quoted exactly from the ticket:

1. "The dashboard should display a welcome message with the logged-in user's name."
2. "The dashboard should display the following financial summary cards:"
   - Total Net Worth
   - Net Change (This Month)
   - Income (This Month)
   - Expenses (This Month)
3. "The Total Net Worth should reflect the combined balance across the user's accounts."
4. "The dashboard should display the following quick actions:"
   - Transfer Money
   - Send Money
   - Pay a Bill
   - Apply for Loan
   - Transactions
5. "Clicking each quick action should navigate the user to its corresponding module."
6. "The sidebar should display the available navigation options:"
   - Dashboard
   - Accounts
   - Transfer
   - Send Money
   - Bill Pay
   - Transactions
   - Apply Loan
   - Notifications
   - Profile
   - Test Cases
7. "The dashboard should display the notification count when unread notifications are available."

## Business rules and values

- Total Net Worth = combined balance across the user's accounts (AC3). The ticket does not say whether all account types (for example loan or credit accounts) are included, or whether any are subtracted.
- Net Change, Income and Expenses are scoped to "This Month" (AC2). The ticket gives no formula; presumably Net Change = Income - Expenses for the current calendar month.
- Notification count is shown only when unread notifications exist (AC7). Behaviour at zero unread is implied (hidden), not stated.
- Quick action to module mapping (AC5) is not stated; the names suggest Transfer Money -> Transfer, Send Money -> Send Money, Pay a Bill -> Bill Pay, Apply for Loan -> Apply Loan, Transactions -> Transactions.

## Roles and permitted actions

- Logged-in banking customer: views the dashboard overview, uses quick actions and sidebar navigation. No other roles are named.

## Messages named in the ticket

- A welcome message containing the logged-in user's name (exact wording not given).
- Card labels: "Total Net Worth", "Net Change (This Month)", "Income (This Month)", "Expenses (This Month)".
- Quick action labels: "Transfer Money", "Send Money", "Pay a Bill", "Apply for Loan", "Transactions".
- Sidebar labels: "Dashboard", "Accounts", "Transfer", "Send Money", "Bill Pay", "Transactions", "Apply Loan", "Notifications", "Profile", "Test Cases".

## Comments (author, date, text)

None (0 comments).

## Linked Confluence content (per page: title, key points, quoted rules)

None.

## Linked issues and attachments

- Linked issues: none.
- Attachments: none.

## Open questions and conflicts

1. The issue type is Bug, but the description is a user story with acceptance criteria and no defect report (no steps, actual vs expected). Is a defect being reported, and if so, which criterion fails?
2. AC1: exact welcome text and which name is shown (display name, first name or username)?
3. AC3: which accounts count toward Total Net Worth, and are loan or credit balances subtracted?
4. AC2: how are Net Change, Income and Expenses calculated, and does "This Month" mean the calendar month? Are transfers between the user's own accounts counted as income or expenses?
5. AC5: the target module for each quick action is not named.
6. AC7: where is the notification count shown (sidebar item, header bell or both), and is it hidden or shown as 0 when there are no unread notifications? Does it cap (for example "9+")?
7. AC6: "Test Cases" is a QA playground link, not a banking feature; confirm it is in scope.
