# Jira SB-5 - App Mapping

- Context: doc/jira-sb-5-context.md
- Generated: 2026-12-01 23:43 (+05:30)
- Tooling: playwright-test MCP server (seed: seed/seed.spec.ts, project seed), signed in as `standard_user`, viewport 1680x906
- Result: as required 7, differently 0, not present 0, not observable 0

## Criteria

| AC | Criterion (as written) | Page / route | Status |
|---|---|---|---|
| AC1 | The dashboard should display a welcome message with the logged-in user's name. | `dashboard` | Behaves as required |
| AC2 | The dashboard should display the following financial summary cards: Total Net Worth, Net Change (This Month), Income (This Month), Expenses (This Month) | `dashboard` | Behaves as required |
| AC3 | The Total Net Worth should reflect the combined balance across the user's accounts. | `dashboard` | Behaves as required |
| AC4 | The dashboard should display the following quick actions: Transfer Money, Send Money, Pay a Bill, Apply for Loan, Transactions | `dashboard` | Behaves as required |
| AC5 | Clicking each quick action should navigate the user to its corresponding module. | `dashboard` -> `transfer`, `send-money`, `bill-pay`, `apply-loan`, `transactions` | Behaves as required |
| AC6 | The sidebar should display the available navigation options: Dashboard, Accounts, Transfer, Send Money, Bill Pay, Transactions, Apply Loan, Notifications, Profile, Test Cases | app shell (all signed-in pages) | Behaves as required |
| AC7 | The dashboard should display the notification count when unread notifications are available. | app shell (top bar and sidebar) | Behaves as required |

## Details

### AC1 Welcome message
- Criterion: "The dashboard should display a welcome message with the logged-in user's name."
- Page: `/bank/dashboard`
- Controls: welcome heading | `getByTestId('dashboard-welcome-message')` (already in `DashboardPage.welcomeMessage`); subtitle paragraph "Here's your financial overview."
- Steps done: opened the dashboard from the seed session.
- Observed: heading (h1) "Welcome back, Alex". The name is the profile first name (`profile.firstName` = "Alex"), not the username; the sidebar user block (`sidebar-user-info`) shows "standard_user".
- Network: client-side only (`GET /api/auth/get-session` 200 on load).
- Console: none
- Status: Behaves as required, because the heading contains the signed-in user's first name.

### AC2 Financial summary cards
- Criterion: "The dashboard should display the following financial summary cards: Total Net Worth, Net Change (This Month), Income (This Month), Expenses (This Month)"
- Page: `/bank/dashboard`
- Controls: container | `getByTestId('dashboard-stat-cards')`; each card | `getByTestId('stat-card')` (4, in order Net Worth, Net Change, Income, Expenses). Only the net worth card has its own IDs: `stat-card-net-worth-label`, `stat-card-net-worth-value`. The other three share `stat-card` / `stat-card-value`, so tests must pick them with `.filter({ hasText: 'Income' })` or by position.
- Steps done: read the cards.
- Observed:
  - "Total Net Worth" / "$17,050.00" / "Across 2 accounts"
  - "Net Change" / "+$0.00" / "This month"
  - "Income" / "+$0.00" / "This month"
  - "Expenses" / "-$0.00" / "This month"
  The labels are "Net Change", "Income" and "Expenses", with "This month" as a separate caption, not "Net Change (This Month)" as one string.
  Seeded transactions for `standard_user` are dated 2026-04-20 to 2026-06-22. Today is 2026-12-01, so there is no activity this month and the three monthly cards show zero. "-$0.00" is shown for Expenses (negative zero formatting).
- Network: client-side only
- Console: none
- Status: Behaves as required, because all four cards are present with their labels and "This month" captions. The monthly calculation itself could not be exercised with non-zero data (see questions).

### AC3 Total Net Worth equals combined balance
- Criterion: "The Total Net Worth should reflect the combined balance across the user's accounts."
- Page: `/bank/dashboard`
- Controls: `getByTestId('stat-card-net-worth-value')`; state via `appState` (`accounts.standard_user`)
- Steps done: read the card and the client state (`bank-app-v4`).
- Observed: accounts Everyday Checking (Checking) 4250 and High-Yield Savings (Savings) 12800; sum 17050; card "$17,050.00"; caption "Across 2 accounts".
- Network: client-side only
- Console: none
- Status: Behaves as required, because the card equals the sum of the account balances.

### AC4 Quick actions present
- Criterion: "The dashboard should display the following quick actions: Transfer Money, Send Money, Pay a Bill, Apply for Loan, Transactions"
- Page: `/bank/dashboard`
- Controls: region | `getByRole('region', { name: 'Quick actions' })` / `getByTestId('quick-actions-section')`, heading "Quick Actions"; links:
  - Transfer Money | `getByTestId('quick-action-transfer')` ("Move funds between your accounts")
  - Send Money | `getByTestId('quick-action-send-money')` ("Pay someone externally")
  - Pay a Bill | `getByTestId('quick-action-bill-pay')` ("Pay utilities and services")
  - Apply for Loan | `getByTestId('quick-action-apply-loan')` ("Personal, auto, home & more")
  - Transactions | `getByTestId('quick-action-transactions')` ("View all account activity")
- Steps done: read the section.
- Observed: the five links above, in that order. The links have no accessible name of their own in the snapshot (text sits in paragraphs), so use the test IDs.
- Network: client-side only
- Console: none
- Status: Behaves as required.

### AC5 Quick action navigation
- Criterion: "Clicking each quick action should navigate the user to its corresponding module."
- Page: `/bank/dashboard` and targets
- Controls: as AC4; target page roots `getByTestId('<module>-page')`
- Steps done: clicked each quick action, read URL and h1, went back.
- Observed:
  - Transfer Money -> `/bank/transfer`, h1 "Transfer Money", `transfer-page`
  - Send Money -> `/bank/send-money`, h1 "Send Money", `send-money-page`
  - Pay a Bill -> `/bank/bill-pay`, h1 "Pay a Bill", `bill-pay-page`
  - Apply for Loan -> `/bank/apply-loan`, h1 "Apply for a Loan", `apply-loan-page`
  - Transactions -> `/bank/transactions`, h1 "Transactions", `transactions-page`
- Network: Next.js route fetches only (`GET /bank/<route>?_rsc=...` 200); no API calls.
- Console: none
- Status: Behaves as required.

### AC6 Sidebar navigation options
- Criterion: "The sidebar should display the available navigation options: Dashboard, Accounts, Transfer, Send Money, Bill Pay, Transactions, Apply Loan, Notifications, Profile, Test Cases"
- Page: app shell, `getByTestId('bank-sidebar')` (`navigation "Main navigation"`)
- Controls: `getByTestId('sidebar-link-<slug>')` for `dashboard`, `accounts`, `transfer`, `send-money`, `bill-pay`, `transactions`, `apply-loan` (group "Main", `sidebar-main-nav`) and `notifications`, `profile`, `test-cases` (group "Account", `sidebar-account-nav`)
- Steps done: read the sidebar.
- Observed: links in order "Dashboard" (`/bank/dashboard`), "Accounts" (`/bank/accounts`), "Transfer" (`/bank/transfer`), "Send Money" (`/bank/send-money`), "Bill Pay" (`/bank/bill-pay`), "Transactions" (`/bank/transactions`), "Apply Loan" (`/bank/apply-loan`), "Notifications" (`/bank/notifications`), "Profile" (`/bank/profile`), "Test Cases" (`/bank/test-cases`). Sidebar links were not clicked in this run (AC6 asks only that they are displayed).
- Network: client-side only
- Console: none
- Status: Behaves as required.

### AC7 Unread notification count
- Criterion: "The dashboard should display the notification count when unread notifications are available."
- Page: app shell
- Controls: top bar link `getByTestId('nav-notifications-link')` (accessible name "Notifications — 2 unread"), badge `getByTestId('topbar-notification-badge')`; sidebar badge `getByTestId('sidebar-notification-badge')` (accessible name "2 unread notifications"); state via `appState` (`notifications.standard_user[].isRead`)
- Steps done: read badges with seed state; set every `standard_user` notification to `isRead: true` in the browser-held state, reloaded the dashboard, read again.
- Observed:
  - Seed state: 4 notifications, 2 with `isRead: false`. Top bar badge "2", sidebar badge "2".
  - All read: both badges absent from the DOM; top bar link name "Notifications"; sidebar link text "Notifications".
- Network: client-side only
- Console: none
- Status: Behaves as required, because the count equals the unread number and is hidden at zero.

## Questions for the product owner

| # | AC | Question |
|---|---|---|
| 1 | All | The ticket is typed Bug but reads as a story and every criterion already behaves as required. Is there a specific defect to reproduce, or should this be retyped as a Story? |
| 2 | AC1 | Should the welcome message show the first name ("Welcome back, Alex"), the full name, or the username? |
| 3 | AC2 | The cards read "Net Change" / "Income" / "Expenses" with a "This month" caption. Is that acceptable for "Net Change (This Month)" etc.? |
| 4 | AC2 | How are Income, Expenses and Net Change calculated: calendar month, and do transfers between own accounts count? Seed data has no current-month transactions, so these show $0.00. |
| 5 | AC2 | Expenses shows "-$0.00" when there are no expenses. Is "$0.00" expected? |
| 6 | AC3 | For a user with a negative balance (overdraft_user: Checking -342.18, Savings 1250), should net worth subtract the negative balance (907.82)? Do loans count? |
| 7 | AC7 | Should the count show in both the top bar and the sidebar? Is there a cap (for example "9+") for many unread notifications? |
| 8 | AC6 | Is "Test Cases" (a QA playground page) meant to be part of the banking sidebar requirement? |

## Not covered by the ticket

- Recent Transactions section on the dashboard (`recent-transactions-section`, five latest rows, "View all" button `view-all-transactions-btn`).
- Top bar: brand link to dashboard, dark mode toggle, Logout button (`topbar-logout-btn`).
- Other roles: `overdraft_user` (negative checking balance; net worth sign), `slow_user` (2500 ms load delay; loading state of cards), `frozen_user`, `error_user`, `admin_user`. Only `standard_user` was observed.
- Monthly cards with current-month activity (requires a transfer, payment or seeded current-month transaction).
- Mobile layout (`mobile-menu-btn`) and the sidebar at small viewports.
- Unread count updating after reading notifications on the Notifications page.
