# SecureBank - Coverage Gap Report

- Generated: 2026-11-23 08:51 (local time)
- Scenarios: `doc/securebank-test-scenarios.md`
- Automated tests: `e2e/tests` (15 spec files, 68 tests with IDs)
- Test results: `e2e/playwright-report/index.html`, run started 2026-11-22 18:26, 10 test entries

> **Warnings**
> - Spec files changed after the last report run (2026-11-23 06:18). Re-run the suite to refresh results.
> - The last report has 10 test entries, but 68 automated IDs exist. The run was partial or filtered.

## Summary

| Metric | Count |
|---|---|
| Scenarios | 154 |
| Automated (a test title carries the scenario ID) | 54 |
| Passing in last run | 8 |
| Failing in last run | 0 |
| Flaky in last run | 0 |
| Skipped in last run | 0 |
| Automated, not in last run | 46 |
| Not automated | 100 |
| Automated but expected result still `Verify` | 33 |
| P1 scenarios without a passing test | 38 |
| Automated tests with no matching scenario ID | 14 |
| Coverage (passing / scenarios) | 8/154 (5.2%) |

## Coverage by module

| Module | Scenarios | P1 | Automated | Passing | Failing / flaky | Skipped / not run | Not automated | Coverage |
|---|---|---|---|---|---|---|---|---|
| LOGIN | 15 | 4 | 10 | 3 | 0 | 7 | 5 | 20% |
| ROLE | 6 | 0 | 0 | 0 | 0 | 0 | 6 | 0% |
| DASH | 8 | 2 | 5 | 2 | 0 | 3 | 3 | 25% |
| ACC | 6 | 1 | 2 | 1 | 0 | 1 | 4 | 17% |
| TRF | 18 | 6 | 5 | 0 | 0 | 5 | 13 | 0% |
| SND | 7 | 2 | 1 | 0 | 0 | 1 | 6 | 0% |
| BILL | 8 | 2 | 1 | 0 | 0 | 1 | 7 | 0% |
| TXN | 13 | 3 | 9 | 1 | 0 | 8 | 4 | 8% |
| LOAN | 11 | 2 | 1 | 0 | 0 | 1 | 10 | 0% |
| NOTIF | 6 | 1 | 4 | 0 | 0 | 4 | 2 | 0% |
| PROF | 12 | 5 | 3 | 0 | 0 | 3 | 9 | 0% |
| SESS | 7 | 3 | 5 | 1 | 0 | 4 | 2 | 14% |
| API | 18 | 8 | 0 | 0 | 0 | 0 | 18 | 0% |
| SEC | 19 | 7 | 8 | 0 | 0 | 8 | 11 | 0% |

## Critical gaps (P1 without a passing test)

| ID | Status | Gap | Title |
|---|---|---|---|
| LOGIN-004 | Verify | Automated, not in last run | [NEG] Sign in with an unknown username shows the same incorrect-credentials banner as a wrong password |
| TRF-001 | Verify | Automated, not in last run | [POS] Valid transfer from Everyday Checking to High-Yield Savings reaches the review step |
| TRF-002 | Verify | Automated, not in last run | [NEG] Review Transfer with no accounts and no amount is rejected |
| TRF-003 | Verify | Not automated | [NEG] Same account selected as From and To is rejected |
| TRF-004 | Verify | Not automated | [NEG] Zero amount is rejected |
| TRF-005 | Verify | Not automated | [NEG] Negative amount is rejected |
| TRF-015 | Verify | Not automated | [NEG] Transfer from the frozen account (`frozen_user`) is blocked |
| SND-001 | Verify | Not automated | [POS] Send to an existing payee reaches the review step |
| SND-002 | Verify | Automated, not in last run | [NEG] Review & Send with no payee selected is rejected |
| BILL-001 | Verify | Not automated | [POS] Pay City Electric Co. $124.50 from Everyday Checking reaches the review step |
| BILL-002 | Verify | Automated, not in last run | [NEG] Review Payment with no biller is rejected |
| TXN-002 | Verify | Automated, not in last run | [POS] Page 2 shows the remaining 8 transactions |
| TXN-013 | Defect candidate | Not automated | [EDGE] Transfer from Savings to Checking has a matching debit on the savings side |
| LOAN-001 | Ready | Automated, not in last run | [POS] Loan list shows five rows on page 1 of 6 |
| LOAN-002 | Defect candidate | Not automated | [POS] Total (Active/Pending) matches the rows it claims to total |
| NOTIF-001 | Ready | Automated, not in last run | [POS] Unread badge count matches the list |
| PROF-001 | Ready | Automated, not in last run | [POS] Personal information displays the stored values |
| PROF-005 | Verify | Not automated | [POS] Change password with correct current password and matching new passwords succeeds |
| PROF-006 | Verify | Not automated | [NEG] Change password with a wrong current password is rejected |
| PROF-007 | Verify | Automated, not in last run | [NEG] New password and confirmation differ |
| PROF-011 | Verify | Not automated | [SEC] Reset All My Data asks for confirmation before acting |
| SESS-002 | Verify | Automated, not in last run | [SEC] After logout, browser Back does not show dashboard data |
| SESS-003 | Verify | Automated, not in last run | [SEC] Each protected route redirects to login when signed out |
| API-001 | Verify | Not automated | [API] Sign-in with valid credentials returns success and a session credential |
| API-002 | Verify | Not automated | [API] Sign-in with a wrong password returns an authentication failure |
| API-003 | Verify | Not automated | [API] Sign-in with an unknown username returns the same failure shape as API-002 |
| API-005 | Verify | Not automated | [API] Accounts request with a valid session returns both accounts |
| API-006 | Verify | Not automated | [API] Accounts request without a session is rejected |
| API-009 | Verify | Not automated | [API] Valid transfer request succeeds and updates both balances |
| API-010 | Verify | Not automated | [API] Transfer above available funds fails without changing balances |
| API-011 | Verify | Not automated | [API] Transfer with the same source and destination fails |
| SEC-001 | Ready | Automated, not in last run | [SEC] Sign-in failure does not reveal whether a username exists |
| SEC-002 | Verify | Automated, not in last run | [SEC] Password is not placed in the URL or in the page after sign-in |
| SEC-003 | Verify | Not automated | [SEC] Repeated failed sign-ins trigger lockout or rate limiting |
| SEC-004 | Verify | Automated, not in last run | [SEC] Script payload in the username field is rendered as text |
| SEC-005 | Verify | Not automated | [SEC] SQL-style payload in the username field does not bypass sign-in |
| SEC-007 | Verify | Automated, not in last run | [SEC] Changing an account identifier to another user's account is refused |
| SEC-016 | Verify | Not automated | [SEC] Transfer amount and account fields are validated server-side when client checks are bypassed |

## Gaps by type

### Failing in last run (0)

None.

### Flaky in last run (0)

None.

### Skipped in last run (0)

None.

### Automated, not in last run (46)

| ID | Priority | Status | Title | Spec location |
|---|---|---|---|---|
| LOGIN-004 | P1 | Verify | [NEG] Sign in with an unknown username shows the same incorrect-credentials banner as a wrong password | `e2e/tests/features/login/login.spec.ts:62` |
| LOGIN-005 | P2 | Verify | [NEG] Username filled, password empty is rejected | `e2e/tests/features/login/login.spec.ts:69` |
| LOGIN-009 | P2 | Defect candidate | [EDGE] Error banner clears after the user fixes input and signs in successfully | `e2e/tests/features/login/login.spec.ts:31` |
| LOGIN-010 | P2 | Verify | [EDGE] Leading or trailing spaces in username | `e2e/tests/features/login/login.spec.ts:75` |
| LOGIN-011 | P3 | Verify | [POS] Pressing Enter in the password field submits the form | `e2e/tests/features/login/login.spec.ts:39` |
| LOGIN-013 | P3 | Verify | [POS] Show/hide password toggle switches the field between masked and visible | `e2e/tests/features/login/login.spec.ts:46` |
| LOGIN-015 | P3 | Ready | [POS] Forgot password link targets `/bank/forgot-password` | `e2e/tests/features/login/login.spec.ts:55` |
| DASH-003 | P2 | Ready | [POS] Recent Transactions shows the five newest transactions in date-descending order | `e2e/tests/features/dashboard/dashboard.spec.ts:23` |
| DASH-004 | P2 | Defect candidate | [POS] Net Change, Income and Expenses reflect June transactions | `e2e/tests/features/dashboard/dashboard.spec.ts:29` |
| DASH-005 | P2 | Ready | [POS] Quick action cards route to their pages | `e2e/tests/features/dashboard/dashboard.spec.ts:36` |
| ACC-002 | P2 | Ready | [POS] Accounts total matches the dashboard total | `e2e/tests/features/accounts/accounts.spec.ts:20` |
| TRF-001 | P1 | Verify | [POS] Valid transfer from Everyday Checking to High-Yield Savings reaches the review step | `e2e/tests/features/transfer/transfer.spec.ts:13` |
| TRF-002 | P1 | Verify | [NEG] Review Transfer with no accounts and no amount is rejected | `e2e/tests/features/transfer/transfer.spec.ts:28` |
| TRF-010 | P2 | Verify | [NEG] Letters or symbols in the amount field | `e2e/tests/features/transfer/transfer.spec.ts:35` |
| TRF-011 | P2 | Verify | [POS] Memo is optional | `e2e/tests/features/transfer/transfer.spec.ts:40` |
| TRF-016 | P2 | Verify | [POS] Completed transfer appears in Transactions and creates a notification | `e2e/tests/features/transfer/transfer.spec.ts:50` |
| SND-002 | P1 | Verify | [NEG] Review & Send with no payee selected is rejected | `e2e/tests/features/send-money/send-money.spec.ts:5` |
| BILL-002 | P1 | Verify | [NEG] Review Payment with no biller is rejected | `e2e/tests/features/bill-pay/bill-pay.spec.ts:5` |
| TXN-002 | P1 | Verify | [POS] Page 2 shows the remaining 8 transactions | `e2e/tests/features/accounts/account-detail.spec.ts:5` |
| TXN-003 | P2 | Verify | [EDGE] Previous page control is disabled on page 1 | `e2e/tests/features/transactions/transactions.spec.ts:21` |
| TXN-004 | P2 | Verify | [POS] Account filter shows only that account's transactions | `e2e/tests/features/transactions/transactions.spec.ts:25` |
| TXN-005 | P2 | Ready | [POS] Type filter "Credits" shows only positive amounts | `e2e/tests/features/transactions/transactions.spec.ts:32` |
| TXN-006 | P2 | Verify | [POS] Type filter "Debits" shows only negative amounts | `e2e/tests/features/transactions/transactions.spec.ts:39` |
| TXN-007 | P2 | Verify | [POS] Search by description "Uber" returns the Uber row | `e2e/tests/features/transactions/transactions.spec.ts:46` |
| TXN-009 | P2 | Verify | [NEG] Search with no match shows an empty state | `e2e/tests/features/transactions/transactions.spec.ts:53` |
| TXN-010 | P2 | Verify | [SEC] Search with script-like or SQL-like text is treated as plain text | `e2e/tests/features/transactions/transactions.spec.ts:58` |
| LOAN-001 | P1 | Ready | [POS] Loan list shows five rows on page 1 of 6 | `e2e/tests/features/loan/loan.spec.ts:5` |
| NOTIF-001 | P1 | Ready | [POS] Unread badge count matches the list | `e2e/tests/features/notifications/notifications.spec.ts:10` |
| NOTIF-002 | P2 | Verify | [POS] Mark read on one item lowers the badge by one | `e2e/tests/features/notifications/notifications.spec.ts:16` |
| NOTIF-003 | P2 | Verify | [POS] Mark all read sets the badge to zero | `e2e/tests/features/notifications/notifications.spec.ts:21` |
| NOTIF-005 | P2 | Defect candidate | [EDGE] Low Balance Alert is consistent with the Everyday Checking balance | `e2e/tests/features/notifications/notifications.spec.ts:27` |
| PROF-001 | P1 | Ready | [POS] Personal information displays the stored values | `e2e/tests/features/profile/profile.spec.ts:10` |
| PROF-007 | P1 | Verify | [NEG] New password and confirmation differ | `e2e/tests/features/profile/profile.spec.ts:17` |
| PROF-010 | P3 | Ready | [POS] Two-Factor Authentication is labelled as a UI demonstration | `e2e/tests/features/profile/profile.spec.ts:25` |
| SESS-002 | P1 | Verify | [SEC] After logout, browser Back does not show dashboard data | `e2e/tests/features/session/session.spec.ts:17` |
| SESS-003 | P1 | Verify | [SEC] Each protected route redirects to login when signed out | `e2e/tests/features/session/session.spec.ts:31` |
| SESS-004 | P2 | Verify | [POS] Sidebar highlights the current page | `e2e/tests/features/session/session.spec.ts:39` |
| SESS-007 | P3 | Verify | [NEG] Unknown route shows a not-found page | `e2e/tests/features/session/session.spec.ts:45` |
| SEC-001 | P1 | Ready | [SEC] Sign-in failure does not reveal whether a username exists | `e2e/tests/features/security/security.spec.ts:12` |
| SEC-002 | P1 | Verify | [SEC] Password is not placed in the URL or in the page after sign-in | `e2e/tests/features/security/security.spec.ts:33` |
| SEC-004 | P1 | Verify | [SEC] Script payload in the username field is rendered as text | `e2e/tests/features/security/security.spec.ts:19` |
| SEC-006 | P2 | Verify | [SEC] Script payload in Transfer memo and Send Money note is stored and rendered as text | `e2e/tests/features/security/security.spec.ts:56` |
| SEC-007 | P1 | Verify | [SEC] Changing an account identifier to another user's account is refused | `e2e/tests/features/security/security.spec.ts:71` |
| SEC-010 | P2 | Verify | [SEC] Full account numbers and passwords are not present in page source, console or client storage | `e2e/tests/features/security/security.spec.ts:42` |
| SEC-012 | P2 | Defect candidate | [SEC] Test credentials are not displayed on the public sign-in page | `e2e/tests/features/security/security.spec.ts:27` |
| SEC-019 | P3 | Verify | [SEC] Script payload in Profile name fields is rendered as text | `e2e/tests/features/security/security.spec.ts:48` |

### Not automated (100)

| ID | Priority | Status | Title | Spec location |
|---|---|---|---|---|
| LOGIN-006 | P2 | Verify | [NEG] Password filled, username empty shows the username message |  |
| LOGIN-007 | P2 | Ready | [NEG] Username case differs from stored value (`Standard_User`) |  |
| LOGIN-008 | P2 | Ready | [NEG] Password case differs (`BANK_SAUCE`) |  |
| LOGIN-012 | P3 | Verify | [EDGE] Sign In button stays reachable after the error banner shifts the layout |  |
| LOGIN-014 | P3 | Verify | [POS] Remember me checked, then browser reload |  |
| ROLE-001 | P2 | Verify | [POS] `locked_user` / `bank_sauce` is blocked from signing in |  |
| ROLE-002 | P2 | Verify | [POS] `frozen_user` / `bank_sauce` signs in, but transfers are blocked |  |
| ROLE-003 | P3 | Verify | [POS] `overdraft_user` / `bank_sauce` shows a negative balance |  |
| ROLE-004 | P3 | Verify | [POS] `slow_user` / `bank_sauce` shows a loading state and completes |  |
| ROLE-005 | P2 | Verify | [POS] `error_user` / `bank_sauce` shows a loan total that disagrees with the rows |  |
| ROLE-006 | P3 | Verify | [POS] `admin_user` / `admin_sauce` reaches the admin view |  |
| DASH-006 | P3 | Verify | [POS] "View all" in Recent Transactions opens the transactions page |  |
| DASH-007 | P3 | Verify | [POS] Dark mode toggle switches the theme |  |
| DASH-008 | P3 | Verify | [EDGE] Dashboard for an account with no transactions |  |
| ACC-003 | P2 | Verify | [POS] View action opens the account's detail |  |
| ACC-004 | P2 | Verify | [POS] Add Account opens the add-account flow |  |
| ACC-005 | P2 | Verify | [NEG] Add Account with missing required fields is rejected |  |
| ACC-006 | P2 | Ready | [SEC] Account numbers are masked to the last four digits in the list |  |
| TRF-003 | P1 | Verify | [NEG] Same account selected as From and To is rejected |  |
| TRF-004 | P1 | Verify | [NEG] Zero amount is rejected |  |
| TRF-005 | P1 | Verify | [NEG] Negative amount is rejected |  |
| TRF-006 | P2 | Verify | [NEG] Amount above the From balance is rejected |  |
| TRF-007 | P2 | Verify | [EDGE] Amount equal to the From balance ($4,250.00) is accepted |  |
| TRF-008 | P2 | Verify | [EDGE] Amount with a single decimal place and with three decimal places |  |
| TRF-009 | P2 | Verify | [EDGE] Very large amount (`999999999999`) |  |
| TRF-012 | P3 | Verify | [EDGE] Memo at maximum length and beyond it |  |
| TRF-013 | P2 | Verify | [POS] Schedule for later reveals a date picker and accepts a future date |  |
| TRF-014 | P2 | Verify | [NEG] Schedule for later with a past date is rejected |  |
| TRF-015 | P1 | Verify | [NEG] Transfer from the frozen account (`frozen_user`) is blocked |  |
| TRF-017 | P2 | Verify | [EDGE] Clicking Review Transfer twice does not create duplicate transfers |  |
| TRF-018 | P3 | Ready | [POS] Cancel returns to the dashboard without a transfer |  |
| SND-001 | P1 | Verify | [POS] Send to an existing payee reaches the review step |  |
| SND-003 | P2 | Verify | [NEG] Zero or empty amount is rejected |  |
| SND-004 | P2 | Verify | [POS] Add a new payee and select it |  |
| SND-005 | P2 | Verify | [NEG] Add payee with an empty name is rejected |  |
| SND-006 | P3 | Verify | [POS] Note is optional |  |
| SND-007 | P3 | Verify | [EDGE] Note at maximum length |  |
| BILL-001 | P1 | Verify | [POS] Pay City Electric Co. $124.50 from Everyday Checking reaches the review step |  |
| BILL-003 | P2 | Verify | [POS] Future payment date queues the payment |  |
| BILL-004 | P2 | Verify | [NEG] Past payment date is rejected |  |
| BILL-005 | P2 | Verify | [EDGE] Payment date equal to today is processed immediately |  |
| BILL-006 | P2 | Verify | [NEG] Zero or negative amount is rejected |  |
| BILL-007 | P2 | Verify | [POS] Add a new biller and select it |  |
| BILL-008 | P3 | Verify | [EDGE] Amount with more than two decimal places |  |
| TXN-008 | P3 | Verify | [EDGE] Search is case-insensitive |  |
| TXN-011 | P3 | Verify | [POS] Sorting by Amount reorders rows ascending and descending |  |
| TXN-012 | P2 | Verify | [POS] Download CSV produces a file that matches the visible rows |  |
| TXN-013 | P1 | Defect candidate | [EDGE] Transfer from Savings to Checking has a matching debit on the savings side |  |
| LOAN-002 | P1 | Defect candidate | [POS] Total (Active/Pending) matches the rows it claims to total |  |
| LOAN-003 | P2 | Ready | [POS] Status values are Pending, Approved and Closed |  |
| LOAN-004 | P2 | Verify | [POS] Loan Type "Home" filter shows only Home loans |  |
| LOAN-005 | P2 | Verify | [POS] Date range filter narrows the list |  |
| LOAN-006 | P2 | Verify | [NEG] To date earlier than From date is rejected or returns no results |  |
| LOAN-007 | P3 | Verify | [POS] Reset clears all filters |  |
| LOAN-008 | P2 | Verify | [POS] Apply for Loan with valid values creates a Pending loan |  |
| LOAN-009 | P2 | Verify | [NEG] Apply for Loan with zero or negative amount is rejected |  |
| LOAN-010 | P3 | Verify | [EDGE] Closed loans show no actionable controls |  |
| LOAN-011 | P2 | Verify | [POS] Loan total disagreement is detectable for `error_user` |  |
| NOTIF-004 | P3 | Ready | [POS] Four notifications display with the stated titles and messages |  |
| NOTIF-006 | P3 | Ready | [POS] Bill reminder amount matches the City Electric Co. transaction |  |
| PROF-002 | P2 | Verify | [POS] Edit personal information and save |  |
| PROF-003 | P2 | Verify | [NEG] Invalid email format is rejected |  |
| PROF-004 | P2 | Verify | [NEG] Invalid phone format is rejected |  |
| PROF-005 | P1 | Verify | [POS] Change password with correct current password and matching new passwords succeeds |  |
| PROF-006 | P1 | Verify | [NEG] Change password with a wrong current password is rejected |  |
| PROF-008 | P2 | Verify | [EDGE] New password equal to the current password |  |
| PROF-009 | P2 | Verify | [EDGE] New password at minimum and maximum length |  |
| PROF-011 | P1 | Verify | [SEC] Reset All My Data asks for confirmation before acting |  |
| PROF-012 | P2 | Verify | [POS] Reset All My Data restores seed values |  |
| SESS-005 | P2 | Verify | [SEC] Session expires after inactivity |  |
| SESS-006 | P3 | Verify | [EDGE] Logout in one tab is reflected in another open tab |  |
| API-001 | P1 | Verify | [API] Sign-in with valid credentials returns success and a session credential |  |
| API-002 | P1 | Verify | [API] Sign-in with a wrong password returns an authentication failure |  |
| API-003 | P1 | Verify | [API] Sign-in with an unknown username returns the same failure shape as API-002 |  |
| API-004 | P2 | Verify | [API] Sign-in with missing fields returns a validation error |  |
| API-005 | P1 | Verify | [API] Accounts request with a valid session returns both accounts |  |
| API-006 | P1 | Verify | [API] Accounts request without a session is rejected |  |
| API-007 | P2 | Verify | [API] Transactions request returns 10 items per page and a total of 18 |  |
| API-008 | P2 | Verify | [API] Transactions request with invalid paging values is rejected or defaulted |  |
| API-009 | P1 | Verify | [API] Valid transfer request succeeds and updates both balances |  |
| API-010 | P1 | Verify | [API] Transfer above available funds fails without changing balances |  |
| API-011 | P1 | Verify | [API] Transfer with the same source and destination fails |  |
| API-012 | P2 | Verify | [API] Transfer with zero, negative or non-numeric amount fails |  |
| API-013 | P2 | Verify | [API] Transfer from a frozen account is forbidden |  |
| API-014 | P2 | Verify | [API] Amounts are returned with two decimal places |  |
| API-015 | P2 | Verify | [API] Loan list filters return the same rows as the UI |  |
| API-016 | P2 | Verify | [API] Marking a notification read twice is idempotent |  |
| API-017 | P3 | Verify | [API] Error responses use a consistent structure across endpoints |  |
| API-018 | P3 | Verify | [API] Slow user responses complete within the agreed threshold |  |
| SEC-003 | P1 | Verify | [SEC] Repeated failed sign-ins trigger lockout or rate limiting |  |
| SEC-005 | P1 | Verify | [SEC] SQL-style payload in the username field does not bypass sign-in |  |
| SEC-008 | P2 | Verify | [SEC] Session cookie uses HttpOnly, Secure and SameSite attributes |  |
| SEC-009 | P2 | Verify | [SEC] Change Password requires the current password on the server |  |
| SEC-011 | P3 | Verify | [SEC] Application responses include anti-framing headers |  |
| SEC-013 | P2 | Verify | [SEC] Reset All My Data requires authentication and is not triggerable cross-site |  |
| SEC-014 | P3 | Verify | [SEC] Logout invalidates the server session |  |
| SEC-015 | P3 | Verify | [SEC] Very long username or password is rejected without a server error |  |
| SEC-016 | P1 | Verify | [SEC] Transfer amount and account fields are validated server-side when client checks are bypassed |  |
| SEC-017 | P2 | Verify | [SEC] Send Money and Bill Pay amounts are validated server-side when client checks are bypassed |  |
| SEC-018 | P3 | Verify | [SEC] Loan application fields are validated server-side |  |

## Automated tests with no matching scenario

| ID | Spec location | Title |
|---|---|---|
| TXN-017 | `e2e/tests/features/accounts/account-detail.spec.ts:23` | TXN-017 [SEC] Search input with markup is rendered as text |
| ADD-002 | `e2e/tests/features/accounts/account-maintenance.spec.ts:23` | ADD-002 [NEG] Save with empty fields shows the name error |
| ADD-003 | `e2e/tests/features/accounts/account-maintenance.spec.ts:33` | ADD-003 [NEG] Save with name only shows the type error |
| ADD-004 | `e2e/tests/features/accounts/account-maintenance.spec.ts:41` | ADD-004 [NEG] Save with name and type but terms unchecked shows the terms error |
| EDIT-001 | `e2e/tests/features/accounts/account-maintenance.spec.ts:53` | EDIT-001 [POS] Edit dialog is prefilled from the row |
| EDIT-002 | `e2e/tests/features/accounts/account-maintenance.spec.ts:64` | EDIT-002 [POS] Saving balance -1 updates the row |
| DEL-001 | `e2e/tests/features/accounts/account-maintenance.spec.ts:75` | DEL-001 [POS] Delete opens confirmation naming the account |
| ACCT-001 | `e2e/tests/features/accounts/accounts.spec.ts:30` | ACCT-001 [POS] My Accounts page shows heading, subtitle and table columns |
| ACCT-002 | `e2e/tests/features/accounts/accounts.spec.ts:37` | ACCT-002 [POS] standard_user sees two seeded accounts with exact values |
| ACCT-003 | `e2e/tests/features/accounts/accounts.spec.ts:51` | ACCT-003 [POS] overdraft_user sees Overdrawn checking and active savings |
| ACCT-005 | `e2e/tests/features/accounts/accounts.spec.ts:65` | ACCT-005 [POS] frozen_user sees the frozen notice above the table |
| ACCT-007 | `e2e/tests/features/accounts/accounts.spec.ts:75` | ACCT-007 [POS] View link opens the account detail page |
| API-SESSION-001 | `e2e/tests/features/api/session.api.spec.ts:6` | API-SESSION-001 [API] The session endpoint responds 200 with a JSON body |
| API-SESSION-002 | `e2e/tests/features/api/session.api.spec.ts:12` | API-SESSION-002 [API] The session endpoint body parses as JSON |

These IDs do not exist in the scenarios file. Either add them to the scenarios or rename the test titles to the scenario IDs.

## Recommended next steps

1. Automate the 100 scenarios marked *Not automated*, P1 first.
2. Re-run the suite from `e2e/` (`npm test`) so the HTML report covers every automated test.
3. Confirm the expected results for the 33 automated scenarios still marked `Verify` against observed app behavior.
4. Reconcile the orphan test IDs with the scenarios file.
