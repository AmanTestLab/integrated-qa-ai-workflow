# Jira SB-5 - Verification Report

- Generated: 2026-12-01 23:57 (+05:30)
- Scenarios file: doc/jira-sb-5-test-scenarios.md
- Strategy: doc/jira-sb-5-test-strategy.md (9 `Explore first`)
- Browser: playwright-test server from the seed test (project `seed`, `seed/seed.spec.ts`), viewport 1680x906. Between `standard_user` scenarios the seed state was restored from a copy of `bank-app-v4` taken right after the seed run; `overdraft_user` was signed in through the login page after clearing storage.
- Result: confirmed 7, corrected 2, defect candidates 0, re-layer 0, not observable 0, skipped 0

## Proposed changes

| ID | Before | Outcome | Proposed status | Proposed expected result |
|---|---|---|---|---|
| SB-5-DASH-005 | Verify | Confirmed | Ready | After paying City Electric Co. 50.00 from Everyday Checking (today's date), the dashboard shows Total Net Worth "$17,000.00", Net Change "-$50.00", Income "+$0.00", Expenses "-$50.00" |
| SB-5-DASH-006 | Verify | Corrected | Ready | After a 100.00 transfer from Everyday Checking to High-Yield Savings, Total Net Worth stays "$17,050.00"; Net Change "+$0.00", Income "+$100.00", Expenses "-$100.00" (the transfer is counted on both sides; question 4 open) |
| SB-5-DASH-007 | Verify | Confirmed | Ready | `overdraft_user` sees Total Net Worth "$907.82" (-342.18 + 1,250.00) with "Across 2 accounts" |
| SB-5-DASH-009 | Verify | Confirmed | Ready | `overdraft_user` sees "Welcome back, Casey", "$907.82" and their own recent transactions; Alex's name and "$17,050.00" are not shown |
| SB-5-DASH-010 | Verify | Confirmed | Ready | With first name `<b>sb5</b>` in app state, the heading text is "Welcome back, <b>sb5</b>" and contains no `b` element |
| SB-5-NAV-002 | Verify | Confirmed | Ready | Each link opens its route with heading: Dashboard "Welcome back, Alex", Accounts "My Accounts", Transfer "Transfer Money", Send Money "Send Money", Bill Pay "Pay a Bill", Transactions "Transactions", Apply Loan "Apply for a Loan", Notifications "Notifications", Profile "Profile & Settings", Test Cases "Automation Test Cases" |
| SB-5-NAV-003 | Verify | Confirmed | Ready | On `/bank/accounts` (and every other page visited) the same ten options are shown in the same order |
| SB-5-NOTIF-003 | Verify | Confirmed | Ready | After "Mark read" on "Transfer Completed" on the Notifications page, both badges show "1", top bar link name "Notifications — 1 unread", page text "1 unread notification" |
| SB-5-NOTIF-004 | Verify | Corrected | Ready | With 12 unread in app state, both badges show "12" (no cap); link names "Notifications — 12 unread" and "12 unread notifications" (question 7 open) |

## Evidence

### SB-5-DASH-005
- Steps run: restored seed; `/bank/bill-pay`; From "Everyday Checking — $4,250.00"; Biller "City Electric Co." (Ref ACC-0042); Amount 50; Payment Date default 2026-12-01; Review Payment; dialog "Confirm Bill Payment ... Amount $50.00 Payment Date 2026-12-01"; Confirm Payment; landed on `/bank/bill-pay/confirmation`; sidebar Dashboard.
- Observed text: stat cards "Total Net Worth $17,000.00 Across 2 accounts", "Net Change -$50.00 This month", "Income +$0.00 This month", "Expenses -$50.00 This month".
- State: Everyday Checking 4200, High-Yield Savings 12800; new transaction 2026-12-01, -50, debit, Utilities, "Bill Pay — City Electric Co.".
- Test IDs used: `bill-pay-from-select`, `bill-pay-from-option`, `biller-search-input`, `biller-option`, `bill-amount-input`, `review-bill-btn`, `confirm-bill-btn`.
- URL: `/bank/dashboard`
- Network: no requests beyond route fetches
- Console: none

### SB-5-DASH-006
- Steps run: restored seed; `/bank/transfer`; From "Everyday Checking — $4,250.00"; To "High-Yield Savings — $12,800.00"; Amount 100; date type Today (default); Review Transfer; dialog "Confirm Transfer From Everyday Checking To High-Yield Savings Amount $100.00 Date 2026-12-01"; Confirm Transfer; landed on `/bank/transfer/confirmation`; sidebar Dashboard.
- Observed text: "Total Net Worth $17,050.00 Across 2 accounts", "Net Change +$0.00 This month", "Income +$100.00 This month", "Expenses -$100.00 This month".
- State: Checking 4150, Savings 12900; two transactions dated 2026-12-01, category Transfer: -100 debit "Transfer to High-Yield Savings" and +100 credit "Transfer from Everyday Checking".
- Test IDs used: `transfer-from-select`, `transfer-from-option`, `transfer-to-select`, `transfer-to-option`, `transfer-amount-input`, `review-transfer-btn`, `confirm-transfer-btn`.
- Why corrected: the scenario only said the effect on Income and Expenses would be recorded. The ticket does not define it, so this is not a defect against the ticket. Question 4 (should own-account transfers count as income and expense?) stays open.
- Network: no requests beyond route fetches
- Console: none

### SB-5-DASH-007 and SB-5-DASH-009
- Steps run: cleared `localStorage` and `sessionStorage`; `/bank/login`; username `overdraft_user`, published password; Enter; waited for "Welcome back".
- Observed text: heading "Welcome back, Casey"; "Total Net Worth $907.82 Across 2 accounts"; monthly cards "+$0.00", "+$0.00", "-$0.00"; sidebar user "overdraft_user"; notification badge "2" (state: 2 unread); recent transactions "Overdraft Fee / Target / ATM Withdrawal / Paycheck — Part Time / Rent Payment".
- State: Everyday Checking -342.18, Emergency Savings 1250.
- URL: `/bank/dashboard`
- Network: `GET /api/auth/get-session` 200
- Console: none

### SB-5-DASH-010
- Steps run: restored seed; set `users.standard_user.profile.firstName` to `<b>sb5</b>` in `bank-app-v4`; reloaded `/bank/dashboard`.
- Observed text: `dashboard-welcome-message` text "Welcome back, <b>sb5</b>", inner HTML escaped (`&lt;b&gt;sb5&lt;/b&gt;`), 0 `b` elements. No dialog.
- Network: no requests beyond page load
- Console: none

### SB-5-NAV-002 and SB-5-NAV-003
- Steps run: from the seed dashboard, clicked each `sidebar-link-<slug>` in turn and read path, `h1` and page root test ID; recorded the sidebar options on every page.
- Observed: accounts `/bank/accounts` "My Accounts" (`accounts-page`); transfer `/bank/transfer` "Transfer Money"; send-money `/bank/send-money` "Send Money"; bill-pay `/bank/bill-pay` "Pay a Bill"; transactions `/bank/transactions` "Transactions"; apply-loan `/bank/apply-loan` "Apply for a Loan"; notifications `/bank/notifications` "Notifications"; profile `/bank/profile` "Profile & Settings"; test-cases `/bank/test-cases` "Automation Test Cases"; dashboard `/bank/dashboard` "Welcome back, Alex". On every page the sidebar listed dashboard, accounts, transfer, send-money, bill-pay, transactions, apply-loan, notifications, profile, test-cases. No link carries `aria-current`.
- Network: route fetches only
- Console: none

### SB-5-NOTIF-003
- Steps run: seed; sidebar Notifications; page shows "2 unread notifications" (`unread-count-text`), "Mark all read" (`mark-all-read-btn`), 4 `notification-item`; clicked button "Mark \"Transfer Completed\" as read" (`mark-read-btn`, first).
- Observed: top bar badge "1", link name "Notifications — 1 unread"; sidebar badge "1"; page text "1 unread notification"; one `mark-read-btn` left; state unread 1.
- Network: none
- Console: none

### SB-5-NOTIF-004
- Steps run: seed; added 10 unread copies of a notification to `notifications.standard_user` in state (12 unread); reloaded `/bank/dashboard`.
- Observed: top bar badge "12", link name "Notifications — 12 unread"; sidebar badge "12", name "12 unread notifications".
- Why corrected: the expected result left the value open ("12" or a cap). The app shows the full number.
- Network: none
- Console: none

## Skipped

None.
