# SecureBank - Exploration Report

- Start URL: https://qaplayground.com/bank/login
- Explored on: 2026-11-22
- Roles tested: `standard_user` (verified). Other published roles were not tested.
- Tooling: Claude in Chrome browser tools

## 1. Site map

| Route | Page | Access | Notes |
|---|---|---|---|
| `/bank/login` | Sign in | Public | Visited only while signed out. Behavior when already signed in is unverified |
| `/bank/forgot-password` | Forgot password | Public (unverified) | Visited while signed in; redirected to `/bank/dashboard`, so the page itself was not inspected |
| `/bank/dashboard` | Dashboard | Authenticated | Landing page after sign-in |
| `/bank/accounts` | My Accounts | Authenticated | Lists accounts with a View action |
| `/bank/transfer` | Transfer Money | Authenticated | Move funds between own accounts |
| `/bank/send-money` | Send Money | Authenticated | Pay an external payee |
| `/bank/bill-pay` | Pay a Bill | Authenticated | Pay a biller |
| `/bank/transactions` | Transactions | Authenticated | Paginated activity list with filters |
| `/bank/apply-loan` | Apply for a Loan | Authenticated | Loan list with filters and an apply action |
| `/bank/notifications` | Notifications | Authenticated | Notification list with mark-read actions |
| `/bank/profile` | Profile & Settings | Authenticated | Personal info, change password, 2FA demo, data reset |
| `/bank/test-cases` | Automation Test Cases | Authenticated | In-app test case tracker (see section 5) |

Sidebar groups: MAIN (Dashboard, Accounts, Transfer, Send Money, Bill Pay, Transactions, Apply Loan) and ACCOUNT (Notifications, Profile, Test Cases). Header: unread-notification bell with badge, dark-mode toggle, Logout. Floating feedback button bottom-right.

## 2. Pages and elements

### Login (`/bank/login`)
- Heading: "SecureBank" / "Sign in to your account"
- Fields:
  - Username: text, placeholder "Enter username"
  - Password: password, placeholder "Enter password", with a show/hide toggle
  - Remember me: checkbox, unchecked by default
- Actions:
  - Sign In: submit button
  - Forgot password?: link to `/bank/forgot-password`
  - Send feedback or report an issue: floating button
- Test credentials panel (on the page): six username/password pairs, all with password `bank_sauce` except admin (`admin_sauce`). Descriptions:
  - `standard_user` - Full access
  - `locked_user` - Locked account
  - `frozen_user` - Frozen, no transfers
  - `overdraft_user` - Negative balance
  - `slow_user` - Slow loading
  - `error_user` - Wrong loan total
  - `admin_user` - Admin view
- Validation (verified):

| Trigger | Message | Location |
|---|---|---|
| Submit with empty username | "Please enter your username." | Banner above the form |
| Submit with a wrong username or password | "The username or password you entered is incorrect." | Banner above the form |

- Stale state (observed): after the empty-username error, the banner stayed visible after the username was filled and a wrong password was submitted. It was replaced by the incorrect-credentials banner only after a submit with both fields filled. Recheck this in a scenario.
- Successful sign-in with `standard_user` / `bank_sauce`: redirects to `/bank/dashboard`.
- Layout note: the banner pushes the Sign In button down by about 25 px, so coordinate-based clicks can miss.

### Dashboard (`/bank/dashboard`)
- Heading: "Welcome back, Alex" / "Here's your financial overview."
- Summary cards:
  - Total Net Worth: $17,050.00, "Across 2 accounts"
  - Net Change: +$0.00, "This month"
  - Income: +$0.00, "This month"
  - Expenses: -$0.00, "This month"
- Quick Actions (cards): Transfer Money, Send Money, Pay a Bill, Apply for Loan, Transactions
- Recent Transactions: 5 rows (Date, Description, Category, Amount), with a "View all" link

Observed values:

| Date | Description | Category | Amount |
|---|---|---|---|
| Jun 22, 2026 | Direct Deposit - ACME Corp | Income | +$3,200.00 |
| Jun 21, 2026 | Whole Foods Market | Groceries | -$87.43 |
| Jun 20, 2026 | City Electric Co. | Utilities | -$124.50 |
| Jun 19, 2026 | Amazon.com | Shopping | -$56.99 |
| Jun 18, 2026 | Uber | Transport | -$18.75 |

Consistency note: the account cards total $17,050.00, which matches $4,250.00 + $12,800.00 on the Accounts page. "Net Change", "Income" and "Expenses" show $0 even though recent transactions include income and expenses. Recheck this in a scenario.

### Accounts (`/bank/accounts`)
- Heading: "My Accounts" / "Manage your accounts and view transaction history."
- Action: Add Account (button, not yet exercised)
- Table columns: Account (name and masked number), Type, Balance, Status, Actions

| Account | Masked number | Type | Balance | Status |
|---|---|---|---|---|
| Everyday Checking | ****4321 | Checking | $4,250.00 | Active |
| High-Yield Savings | ****8765 | Savings | $12,800.00 | Active |

### Transfer (`/bank/transfer`)
- Heading: "Transfer Money" / "Move funds between your accounts"
- Fields:
  - From Account: select, placeholder "Select account"
  - To Account: select, placeholder "Select account"
  - Amount: number, placeholder "0.00", with a $ prefix
  - Memo: text, optional, placeholder "e.g. Rent, vacation fund..."
  - Transfer Date: radio, "Today" or "Schedule for later" (which is selected by default is unverified)
- Actions: Review Transfer (submit), Cancel (returns to dashboard)
- Not yet exercised: the review step, validation, same-account transfers, zero or negative amounts, insufficient funds, and the scheduled-date picker.

### Send Money (`/bank/send-money`)
- Heading: "Send Money" / "Pay someone externally"
- Fields:
  - From Account: select, placeholder "Select account"
  - Payee: select, placeholder "Select a payee", with an "Add" control
  - Amount: number, with a $ prefix
  - Note: text, optional
- Actions: Review & Send, Cancel
- Not yet exercised: the add-payee flow and the review step.

### Bill Pay (`/bank/bill-pay`)
- Heading: "Pay a Bill" / "Pay utilities and services"
- Fields:
  - From Account: select
  - Biller: select, with an "Add" control
  - Amount: number, with a $ prefix
  - Payment Date: date picker
  - Memo: text, optional
- Helper text: "Scheduling a future date will queue the payment."
- Actions: Review Payment, Cancel
- Not yet exercised: the add-biller flow, the review step, and scheduling behavior.

### Transactions (`/bank/transactions`)
- Heading: "Transactions" / "All activity across your accounts"
- Filters: Search (text), Account (default "all"), Type (All, Credits, Debits)
- Table columns: Date, Account, Description, Category, Amount (sortable)
- Pagination: "Showing 1-10 of 18", page buttons 1 and 2, previous/next
- Action: Download CSV
- Page 1 rows:

| Date | Account | Description | Category | Amount |
|---|---|---|---|---|
| Jun 22, 2026 | Everyday Checking | Direct Deposit - ACME Corp | Income | +$3,200.00 |
| Jun 21, 2026 | Everyday Checking | Whole Foods Market | Groceries | -$87.43 |
| Jun 20, 2026 | Everyday Checking | City Electric Co. | Utilities | -$124.50 |
| Jun 20, 2026 | High-Yield Savings | Interest Payment | Income | +$42.67 |
| Jun 19, 2026 | Everyday Checking | Amazon.com | Shopping | -$56.99 |
| Jun 18, 2026 | Everyday Checking | Uber | Transport | -$18.75 |
| Jun 17, 2026 | Everyday Checking | Blue Bottle Coffee | Dining | -$12.50 |
| Jun 16, 2026 | Everyday Checking | CVS Pharmacy | Health | -$34.20 |
| Jun 15, 2026 | Everyday Checking | Netflix Subscription | Entertainment | -$15.99 |
| Jun 14, 2026 | Everyday Checking | Transfer from Savings | Transfer | +$500.00 |

- Not yet exercised: page 2 (8 more rows), search, account and type filters, sorting, and CSV download.

### Apply for a Loan (`/bank/apply-loan`)
- Heading: "Apply for a Loan" / "Personal, auto, home, and student loans"
- Actions: Reset, Apply for Loan (button, not yet exercised)
- Filters: Search, Loan Type (default "all"), From date, To date
- Table columns: Date, Reference, Type, Term, Interest, Amount (sortable), Status, Actions
- Page 1 rows:

| Date | Reference | Type | Term | Interest | Amount | Status |
|---|---|---|---|---|---|---|
| Jun 15, 2026 | LOAN-20260615-1000 | Home | 36 mo | 4.5% | $15,000.00 | Pending |
| May 28, 2026 (updated Jun 1) | LOAN-20260528-1001 | Auto | 48 mo | 6.2% | $9,800.00 | Approved |
| May 7, 2026 | LOAN-20260507-1002 | Personal | 12 mo | 10.5% | $2,500.00 | Pending |
| Apr 19, 2026 (updated Apr 21) | LOAN-20260419-1003 | Student | 36 mo | 5% | $12,000.00 | Approved |
| Apr 2, 2026 (updated Jun 10) | LOAN-20260402-1004 | Home | 60 mo | 3.8% | $45,000.00 | Closed |

- Summary: "Total (Active/Pending) $39,300.00". This equals the sum of the Pending and Approved rows ($15,000 + $2,500 + $9,800 + $12,000) and excludes the Closed row. The page does not state this rule; "Active" is not defined. Recheck in a scenario.
- Pagination: "Showing 1-5 of 6", page buttons 1 and 2.
- Not yet exercised: the apply-for-loan form, page 2 (one more loan), filters, and the actions column.

### Notifications (`/bank/notifications`)
- Heading: "Notifications" / "2 unread notifications"
- Action: Mark all read, plus Mark read per item
- Items:

| Title | Message | Age |
|---|---|---|
| Transfer Completed | Your transfer of $500.00 to Everyday Checking was successful. | 2 hours ago |
| New Login Detected | A new login was detected from San Francisco, CA on Chrome / macOS. | 5 hours ago |
| Bill Payment Reminder | Your City Electric Co. bill of $124.50 is due in 3 days. | 1 day ago |
| Low Balance Alert | Your Everyday Checking balance has dropped below $500. | 2 days ago |

- Not yet exercised: mark read, mark all read, and the unread badge update.
- Consistency note: the Everyday Checking balance is $4,250.00 (Accounts page), yet the low-balance alert says it dropped below $500. Recheck in a scenario.

### Profile & Settings (`/bank/profile`)
- Heading: "Profile & Settings"
- Personal Information (with Edit):

| Field | Value |
|---|---|
| Username | standard_user (read-only in view) |
| First Name | Alex |
| Last Name | Morgan |
| Email | alex.morgan@example.com |
| Phone | (415) 555-0101 |
| Address | 123 Market Street, San Francisco, CA 94105 |

- Change Password: Current Password, New Password, Confirm New Password, Change Password (submit). Not yet exercised.
- Security: Two-Factor Authentication. The page labels it "UI demonstration only - no real 2FA implemented".
- Danger Zone: "Reset All My Data", which restores accounts, transactions, payees, billers and notifications to seed values and cannot be undone. Do not click it during automated runs unless the scenario is to test the reset.

### Test Cases (`/bank/test-cases`)
- Heading: "Automation Test Cases" / "Track and verify test scenarios across the bank app"
- Progress tabs: Dashboard 0/6, Account 0/6, Transfer 0/6, Send Money 0/6, Bill Pay 0/6, Transaction 0/6, Apply Loan 0/6
- Columns: Done, ID, Name, Steps, Expected Result, Severity, Priority
- Visible rows: six Dashboard cases (TC-DASH-001 to TC-DASH-006). Other groups were not inspected.

## 3. Flows

1. **Sign in (success)**: open `/bank/login`, enter `standard_user` / `bank_sauce`, submit, land on `/bank/dashboard` showing "Welcome back, Alex".
2. **Sign in (empty username)**: submit with username empty, see "Please enter your username.", stay on login.
3. **Sign in (wrong credentials)**: enter `standard_user` / wrong password, submit, see "The username or password you entered is incorrect.", stay on login.
4. **Navigate from dashboard**: use the sidebar or quick actions to reach each authenticated page.
5. **Sign out**: Logout button in the header. Not yet exercised.

## 4. Test data

| Value | Purpose | Observed behavior |
|---|---|---|
| `standard_user` / `bank_sauce` | Full-access happy path | Signs in to dashboard |
| `standard_user` / `wrong_pass` | Negative login | Incorrect-credentials banner |
| empty username | Required-field check | "Please enter your username." |
| `locked_user`, `frozen_user`, `overdraft_user`, `slow_user`, `error_user` | Published, not tested | - |
| `admin_user` / `admin_sauce` | Published, not tested | - |

## 5. Observations and anomalies

1. **Stale validation banner**: the empty-username banner persisted after the field was filled, until a later submit. Recheck the exact trigger and whether the banner clears on input.
2. **Form input and framework state**: `form_input` changed the visible value but did not clear the empty-field error. Typing on the field worked. Automated tests should use real typing, not direct value assignment, if the app depends on input events.
3. **Dashboard summary cards**: Net Change, Income and Expenses show $0 while recent transactions show income and expenses for June.
4. **Low balance alert vs. balance**: the alert says the Everyday Checking balance dropped below $500, but the account shows $4,250.00.
5. **Loan total**: "Total (Active/Pending) $39,300.00" has no visible explanation. Verify the calculation in a scenario.
6. **Forgot password**: visited while signed in, which redirected to the dashboard. The page itself was not inspected.
7. **Protected routes while signed out**: not verified.
8. **Two-factor authentication**: a UI demo only, with no real behavior to test.
9. **Reset All My Data**: destructive, and it affects seed data for every test run. Keep it out of regression unless it is the test target.
10. **Test cases page**: the app ships its own list of test cases (TC-DASH-001 to 006 visible). Treat them as a reference, not as verified expectations.
11. **Layout shift**: the validation banner moves the Sign In button, so coordinate clicks on login can miss. Automated locators should use roles or labels.

## 6. Scenario candidates

Behaviors worth a test, grouped by flow. Not full test cases.

- **Login**: valid sign-in lands on dashboard; empty username error; wrong password error; password show/hide toggle; Remember me persists; Forgot password link target; locked/frozen/overdraft/slow/error role behavior (to be explored).
- **Dashboard**: welcome name; summary card values vs. accounts; recent transactions show five newest rows; quick action links route correctly; dark-mode toggle.
- **Accounts**: two active accounts with correct masked numbers and balances; View action.
- **Transfer**: required fields; same-account rejection; amount validation; review step; scheduled date.
- **Send Money and Bill Pay**: payee and biller selection; add-payee and add-biller flows; amount validation; review step; future-date scheduling.
- **Transactions**: pagination (18 rows, 10 per page); search; account and type filters; sorting; CSV download.
- **Apply for a Loan**: filters; pagination (6 rows); status values; apply flow (to be explored); total calculation.
- **Notifications**: unread count matches badge; mark read; mark all read.
- **Profile**: personal info display; change password validation; 2FA demo is not testable beyond display.
- **Session**: logout returns to login; protected routes when signed out (to be verified).
