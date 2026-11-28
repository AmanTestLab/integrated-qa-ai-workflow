# SecureBank - Test Scenarios

- Source: `doc/securebank-exploration.md`; ACCT, ADD, EDIT, DEL and ACCD also use `doc-archive-accounts-only-2026-11-23/securebank-exploration.md`
- Start URL: https://qaplayground.com/bank/login
- Scenario count: 165 (see coverage check at the end)

## Legend

**Type tags** (first element of every title)

| Tag | Meaning |
|---|---|
| `[POS]` | Positive: valid input, expected success path |
| `[NEG]` | Negative: invalid input, failure handling, rejected actions |
| `[EDGE]` | Edge: boundaries, empty or extreme values, unusual state |
| `[API]` | API: request/response contract and data integrity |
| `[SEC]` | Security: authentication, authorization, injection, exposure, session |

**Priority**

| Priority | Meaning |
|---|---|
| `P1` | Critical. Smoke suite. Blocks release if failing. |
| `P2` | Important. Regression suite. |
| `P3` | Extended. Full regression or on demand. |

**Status**

| Status | Meaning |
|---|---|
| `Ready` | Expected result is backed by an observed behavior in the exploration report |
| `Verify` | Expected result is not yet observed. Confirm during exploration before automating |
| `Defect candidate` | The report shows behavior that conflicts with what the app implies |

## Preconditions and test data

- **Published login accounts** (from the login page): `standard_user` / `bank_sauce` for the full-access path. Other roles are listed under ROLE.
- **Baseline data** (as observed): Everyday Checking `****4321` $4,250.00; High-Yield Savings `****8765` $12,800.00; 18 transactions; 6 loans; 4 notifications, 2 unread.
- **Destructive scenarios** (anything that changes shared seed data, such as PROF-012) run only in an isolated environment, and must be re-seeded afterward.
- **Security payloads** are non-executing. Assert the rendered text or the response, not a browser dialog.

---

## LOGIN - Sign in

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| LOGIN-001 | P1 | Ready | [POS] Sign in with `standard_user` / `bank_sauce` lands on the dashboard | URL `/bank/dashboard`; heading "Welcome back, Alex" |
| LOGIN-002 | P1 | Ready | [NEG] Submit with both fields empty shows the username message | Banner "Please enter your username."; stays on `/bank/login` |
| LOGIN-003 | P1 | Ready | [NEG] Sign in with a wrong password shows the incorrect-credentials banner | Banner "The username or password you entered is incorrect."; stays on login |
| LOGIN-004 | P1 | Verify | [NEG] Sign in with an unknown username shows the same incorrect-credentials banner as a wrong password | Identical message to LOGIN-003 |
| LOGIN-005 | P2 | Verify | [NEG] Username filled, password empty is rejected | Password validation message (exact text not yet observed); stays on login |
| LOGIN-006 | P2 | Verify | [NEG] Password filled, username empty shows the username message | "Please enter your username." |
| LOGIN-007 | P2 | Ready | [NEG] Username case differs from stored value (`Standard_User`) | Incorrect-credentials banner (case sensitivity to confirm) |
| LOGIN-008 | P2 | Ready | [NEG] Password case differs (`BANK_SAUCE`) | Incorrect-credentials banner |
| LOGIN-009 | P2 | Defect candidate | [EDGE] Error banner clears after the user fixes input and signs in successfully | Banner from a prior error is gone on successful sign-in. Exploration showed the banner persisting after the username was filled |
| LOGIN-010 | P2 | Verify | [EDGE] Leading or trailing spaces in username | Trimmed and accepted, or rejected with a message. Behavior not yet observed |
| LOGIN-011 | P3 | Verify | [POS] Pressing Enter in the password field submits the form | Same result as clicking Sign In |
| LOGIN-012 | P3 | Verify | [EDGE] Sign In button stays reachable after the error banner shifts the layout | Button clickable at its new position without coordinate guessing |
| LOGIN-013 | P3 | Verify | [POS] Show/hide password toggle switches the field between masked and visible | Password text visible while toggled on; masked again when toggled off |
| LOGIN-014 | P3 | Verify | [POS] Remember me checked, then browser reload | Remember-me state persists (behavior not yet observed) |
| LOGIN-015 | P3 | Ready | [POS] Forgot password link targets `/bank/forgot-password` | Link `href` is `/bank/forgot-password`; page content not yet inspected |

## ROLE - Published test roles

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| ROLE-001 | P2 | Verify | [POS] `locked_user` / `bank_sauce` is blocked from signing in | Locked-account message (exact text to confirm) |
| ROLE-002 | P2 | Verify | [POS] `frozen_user` / `bank_sauce` signs in, but transfers are blocked | Sign-in succeeds; transfer attempts rejected (see TRF-015) |
| ROLE-003 | P3 | Verify | [POS] `overdraft_user` / `bank_sauce` shows a negative balance | Negative balance displayed with consistent formatting |
| ROLE-004 | P3 | Verify | [POS] `slow_user` / `bank_sauce` shows a loading state and completes | Loading indicator visible; dashboard loads within the agreed threshold |
| ROLE-005 | P2 | Verify | [POS] `error_user` / `bank_sauce` shows a loan total that disagrees with the rows | Mismatch is visible and detectable (see LOAN-011) |
| ROLE-006 | P3 | Verify | [POS] `admin_user` / `admin_sauce` reaches the admin view | Admin view renders; behavior to define once explored |

## DASH - Dashboard

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| DASH-001 | P1 | Ready | [POS] Dashboard loads after sign-in | Heading "Welcome back, Alex"; "Here's your financial overview." |
| DASH-002 | P1 | Ready | [POS] Total Net Worth equals the sum of account balances | $17,050.00 = $4,250.00 + $12,800.00; "Across 2 accounts" |
| DASH-003 | P2 | Ready | [POS] Recent Transactions shows the five newest transactions in date-descending order | Rows Jun 22 to Jun 18, 2026, matching the transactions page |
| DASH-004 | P2 | Defect candidate | [POS] Net Change, Income and Expenses reflect June transactions | Exploration shows $0 for all three while June income and expenses exist |
| DASH-005 | P2 | Ready | [POS] Quick action cards route to their pages | Transfer Money to `/bank/transfer`; Send Money to `/bank/send-money`; Pay a Bill to `/bank/bill-pay`; Apply for Loan to `/bank/apply-loan`; Transactions to `/bank/transactions` |
| DASH-006 | P3 | Verify | [POS] "View all" in Recent Transactions opens the transactions page | Navigates to `/bank/transactions` |
| DASH-007 | P3 | Verify | [POS] Dark mode toggle switches the theme | Theme changes; choice persists across navigation (persistence not yet observed) |
| DASH-008 | P3 | Verify | [EDGE] Dashboard for an account with no transactions | Empty state shown; totals show $0 without layout breakage |

## ACC - Accounts

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| ACC-001 | P1 | Ready | [POS] Accounts list shows both active accounts with correct values | Everyday Checking, ****4321, Checking, $4,250.00, Active; High-Yield Savings, ****8765, Savings, $12,800.00, Active |
| ACC-002 | P2 | Ready | [POS] Accounts total matches the dashboard total | Sum of balances equals DASH-002 |
| ACC-003 | P2 | Verify | [POS] View action opens the account's detail | Detail view for the selected account (destination not yet explored) |
| ACC-004 | P2 | Verify | [POS] Add Account opens the add-account flow | Flow opens; a valid submission adds an account (not yet explored) |
| ACC-005 | P2 | Verify | [NEG] Add Account with missing required fields is rejected | Validation message per field; no account created |
| ACC-006 | P2 | Ready | [SEC] Account numbers are masked to the last four digits in the list | Only `****4321` and `****8765` are shown |

## ACCT - My Accounts page

Restored 2026-11-23 from the archived accounts-only run; observed behavior is recorded in `doc-archive-accounts-only-2026-11-23/securebank-exploration.md`.

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| ACCT-001 | P1 | Ready | [POS] My Accounts page shows heading, subtitle and table columns | Heading "My Accounts" (testid `accounts-page-title`). Subtitle "Manage your accounts and view transaction history." Table columns: Account, Type, Balance, Status, Actions. |
| ACCT-002 | P1 | Ready | [POS] standard_user sees two seeded accounts with exact values | Everyday Checking, ****4321, Checking, $4,250.00, Active. High-Yield Savings, ****8765, Savings, $12,800.00, Active. |

## ADD - Add Account dialog

Restored 2026-11-23 from the archived accounts-only run; observed behavior is recorded in `doc-archive-accounts-only-2026-11-23/securebank-exploration.md`.

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| ADD-001 | P1 | Ready | [POS] Add Account opens the "Add New Account" dialog with all fields | Dialog title "Add New Account". Fields: Account Name, Account Type ("Select type"), Starting Balance, terms checkbox. Buttons: Cancel, Add Account. |
| ADD-002 | P1 | Ready | [NEG] Save with empty fields shows the name error | Message "Please enter an account name." appears in the dialog. Dialog stays open. |
| ADD-003 | P1 | Ready | [NEG] Save with name only shows the type error | Message "Please select an account type." appears in the dialog. Dialog stays open. |
| ADD-004 | P1 | Ready | [NEG] Save with name and type but terms unchecked shows the terms error | Message "Please accept the terms and conditions to continue." appears in the dialog. Dialog stays open. |

## EDIT - Edit Account dialog

Restored 2026-11-23 from the archived accounts-only run; observed behavior is recorded in `doc-archive-accounts-only-2026-11-23/securebank-exploration.md`.

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| EDIT-001 | P1 | Ready | [POS] Edit dialog is prefilled from the row | Name "Everyday Checking", type "Checking", balance "4250". Buttons: Cancel, Save Changes. |

## DEL - Delete Account dialog

Restored 2026-11-23 from the archived accounts-only run; observed behavior is recorded in `doc-archive-accounts-only-2026-11-23/securebank-exploration.md`.

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| DEL-001 | P1 | Ready | [POS] Delete opens confirmation naming the account | Dialog "Delete Account" with text "Are you sure you want to delete Everyday Checking? This will also remove its transaction history. This action cannot be undone." Buttons: Cancel, Delete Account. |

## ACCD - Account detail page

Restored 2026-11-23 from the archived accounts-only run; observed behavior is recorded in `doc-archive-accounts-only-2026-11-23/securebank-exploration.md`.

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| ACCD-001 | P1 | Ready | [POS] First page shows 10 transactions and total 12 | Summary "Showing 1–10 of 12". First row: Jun 22, 2026, Direct Deposit — ACME Corp, Income, +$3,200.00, running $4,250.00. |
| ACCD-002 | P1 | Ready | [NEG] Unknown account ID shows "Account not found" | Heading "Account not found". Body "The account acc-does-not-exist doesn't exist." Action "Back to Accounts". |

## TRF - Transfer

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| TRF-001 | P1 | Verify | [POS] Valid transfer from Everyday Checking to High-Yield Savings reaches the review step | Review shows from account, to account, amount, memo and date |
| TRF-002 | P1 | Verify | [NEG] Review Transfer with no accounts and no amount is rejected | Validation for From, To and Amount; no review step |
| TRF-003 | P1 | Verify | [NEG] Same account selected as From and To is rejected | Rejection message; no review step |
| TRF-004 | P1 | Verify | [NEG] Zero amount is rejected | Validation message for amount |
| TRF-005 | P1 | Verify | [NEG] Negative amount is rejected | Validation message for amount |
| TRF-006 | P2 | Verify | [NEG] Amount above the From balance is rejected | Insufficient-funds message; balances unchanged |
| TRF-007 | P2 | Verify | [EDGE] Amount equal to the From balance ($4,250.00) is accepted | Review step reached |
| TRF-008 | P2 | Verify | [EDGE] Amount with a single decimal place and with three decimal places | `10.5` accepted; `10.555` rejected or rounded to two places (rule to confirm) |
| TRF-009 | P2 | Verify | [EDGE] Very large amount (`999999999999`) | Rejected with a validation message; no overflow |
| TRF-010 | P2 | Verify | [NEG] Letters or symbols in the amount field | Field rejects or ignores non-numeric input |
| TRF-011 | P2 | Verify | [POS] Memo is optional | Transfer proceeds with an empty memo |
| TRF-012 | P3 | Verify | [EDGE] Memo at maximum length and beyond it | Maximum enforced or rejected with a message; no truncation without notice |
| TRF-013 | P2 | Verify | [POS] Schedule for later reveals a date picker and accepts a future date | Future date accepted; review shows scheduled date |
| TRF-014 | P2 | Verify | [NEG] Schedule for later with a past date is rejected | Validation message; no review step |
| TRF-015 | P1 | Verify | [NEG] Transfer from the frozen account (`frozen_user`) is blocked | Rejection message: transfers not allowed |
| TRF-016 | P2 | Verify | [POS] Completed transfer appears in Transactions and creates a notification | New transaction row on both accounts; "Transfer Completed" notification |
| TRF-017 | P2 | Verify | [EDGE] Clicking Review Transfer twice does not create duplicate transfers | Single review or single submission; one transaction recorded |
| TRF-018 | P3 | Ready | [POS] Cancel returns to the dashboard without a transfer | Navigates to `/bank/dashboard`; no new transaction |

## SND - Send Money

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| SND-001 | P1 | Verify | [POS] Send to an existing payee reaches the review step | Review shows from account, payee, amount and note |
| SND-002 | P1 | Verify | [NEG] Review & Send with no payee selected is rejected | Validation for Payee; no review step |
| SND-003 | P2 | Verify | [NEG] Zero or empty amount is rejected | Validation message for amount |
| SND-004 | P2 | Verify | [POS] Add a new payee and select it | New payee appears in the dropdown and can be selected |
| SND-005 | P2 | Verify | [NEG] Add payee with an empty name is rejected | Validation message; payee not created |
| SND-006 | P3 | Verify | [POS] Note is optional | Send proceeds with an empty note |
| SND-007 | P3 | Verify | [EDGE] Note at maximum length | Maximum enforced or rejected with a message |

## BILL - Bill Pay

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| BILL-001 | P1 | Verify | [POS] Pay City Electric Co. $124.50 from Everyday Checking reaches the review step | Review shows account, biller, amount and date |
| BILL-002 | P1 | Verify | [NEG] Review Payment with no biller is rejected | Validation for Biller; no review step |
| BILL-003 | P2 | Verify | [POS] Future payment date queues the payment | Payment shown as scheduled, not completed (helper text: "Scheduling a future date will queue the payment.") |
| BILL-004 | P2 | Verify | [NEG] Past payment date is rejected | Validation message for date |
| BILL-005 | P2 | Verify | [EDGE] Payment date equal to today is processed immediately | Treated as an immediate payment |
| BILL-006 | P2 | Verify | [NEG] Zero or negative amount is rejected | Validation message for amount |
| BILL-007 | P2 | Verify | [POS] Add a new biller and select it | New biller appears in the dropdown |
| BILL-008 | P3 | Verify | [EDGE] Amount with more than two decimal places | Rejected or rounded to cents; rule to confirm |

## TXN - Transactions

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| TXN-001 | P1 | Ready | [POS] Transactions page shows 10 rows on page 1 of 18 | "Showing 1-10 of 18"; rows match the report's page 1 table |
| TXN-002 | P1 | Verify | [POS] Page 2 shows the remaining 8 transactions | 8 rows; no duplicates of page 1 |
| TXN-003 | P2 | Verify | [EDGE] Previous page control is disabled on page 1 | Previous control unavailable |
| TXN-004 | P2 | Verify | [POS] Account filter shows only that account's transactions | Selecting Everyday Checking hides High-Yield Savings rows |
| TXN-005 | P2 | Ready | [POS] Type filter "Credits" shows only positive amounts | Page 1 credits: +$3,200.00, +$42.67, +$500.00 |
| TXN-006 | P2 | Verify | [POS] Type filter "Debits" shows only negative amounts | Only negative amounts listed |
| TXN-007 | P2 | Verify | [POS] Search by description "Uber" returns the Uber row | Jun 18, 2026, Uber, Transport, -$18.75 |
| TXN-008 | P3 | Verify | [EDGE] Search is case-insensitive | `uber` returns the same row as `Uber` |
| TXN-009 | P2 | Verify | [NEG] Search with no match shows an empty state | Empty-state message; no error |
| TXN-010 | P2 | Verify | [SEC] Search with script-like or SQL-like text is treated as plain text | No execution; no error; no results |
| TXN-011 | P3 | Verify | [POS] Sorting by Amount reorders rows ascending and descending | Order flips on each click |
| TXN-012 | P2 | Verify | [POS] Download CSV produces a file that matches the visible rows | File contents match the table rows (format and filename to confirm) |
| TXN-013 | P1 | Defect candidate | [EDGE] Transfer from Savings to Checking has a matching debit on the savings side | Checking shows "Transfer from Savings" +$500.00 (Jun 14). Savings-side debit not seen on page 1; verify on page 2 |

## LOAN - Apply for a Loan

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| LOAN-001 | P1 | Ready | [POS] Loan list shows five rows on page 1 of 6 | "Showing 1-5 of 6"; rows match the report |
| LOAN-002 | P1 | Defect candidate | [POS] Total (Active/Pending) matches the rows it claims to total | $39,300.00 matches Pending plus Approved rows; "Active" is undefined. Confirm the rule |
| LOAN-003 | P2 | Ready | [POS] Status values are Pending, Approved and Closed | Each row shows one of the three statuses |
| LOAN-004 | P2 | Verify | [POS] Loan Type "Home" filter shows only Home loans | Two rows: LOAN-20260615-1000 and LOAN-20260402-1004 |
| LOAN-005 | P2 | Verify | [POS] Date range filter narrows the list | Only loans within the From and To dates |
| LOAN-006 | P2 | Verify | [NEG] To date earlier than From date is rejected or returns no results | Validation message or empty state; no error |
| LOAN-007 | P3 | Verify | [POS] Reset clears all filters | Filters return to defaults; full list returns |
| LOAN-008 | P2 | Verify | [POS] Apply for Loan with valid values creates a Pending loan | New row with status Pending and a new reference |
| LOAN-009 | P2 | Verify | [NEG] Apply for Loan with zero or negative amount is rejected | Validation message; no loan created |
| LOAN-010 | P3 | Verify | [EDGE] Closed loans show no actionable controls | Actions column empty or disabled for LOAN-20260402-1004 |
| LOAN-011 | P2 | Verify | [POS] Loan total disagreement is detectable for `error_user` | Total differs from the sum of rows; test fails as intended for that role |

## NOTIF - Notifications

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| NOTIF-001 | P1 | Ready | [POS] Unread badge count matches the list | Badge 2; heading "2 unread notifications" |
| NOTIF-002 | P2 | Verify | [POS] Mark read on one item lowers the badge by one | Badge 1; that item no longer unread |
| NOTIF-003 | P2 | Verify | [POS] Mark all read sets the badge to zero | Badge cleared; all items read |
| NOTIF-004 | P3 | Ready | [POS] Four notifications display with the stated titles and messages | Transfer Completed; New Login Detected; Bill Payment Reminder; Low Balance Alert |
| NOTIF-005 | P2 | Defect candidate | [EDGE] Low Balance Alert is consistent with the Everyday Checking balance | Alert says below $500; account shows $4,250.00 |
| NOTIF-006 | P3 | Ready | [POS] Bill reminder amount matches the City Electric Co. transaction | $124.50 in both places |

## PROF - Profile and Settings

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| PROF-001 | P1 | Ready | [POS] Personal information displays the stored values | Alex, Morgan, alex.morgan@example.com, (415) 555-0101, 123 Market Street, San Francisco, CA 94105 |
| PROF-002 | P2 | Verify | [POS] Edit personal information and save | Saved values shown after reload |
| PROF-003 | P2 | Verify | [NEG] Invalid email format is rejected | Validation message; value not saved |
| PROF-004 | P2 | Verify | [NEG] Invalid phone format is rejected | Validation message; value not saved |
| PROF-005 | P1 | Verify | [POS] Change password with correct current password and matching new passwords succeeds | Success message; sign-in works with the new password |
| PROF-006 | P1 | Verify | [NEG] Change password with a wrong current password is rejected | Rejection message; password unchanged |
| PROF-007 | P1 | Verify | [NEG] New password and confirmation differ | Mismatch message; password unchanged |
| PROF-008 | P2 | Verify | [EDGE] New password equal to the current password | Rejected or accepted per policy (policy to confirm) |
| PROF-009 | P2 | Verify | [EDGE] New password at minimum and maximum length | Boundaries enforced consistently with the stated policy |
| PROF-010 | P3 | Ready | [POS] Two-Factor Authentication is labelled as a UI demonstration | Label "UI demonstration only - no real 2FA implemented"; sign-in prompts no second factor |
| PROF-011 | P1 | Verify | [SEC] Reset All My Data asks for confirmation before acting | Confirmation step before reset (destructive; isolated environment only) |
| PROF-012 | P2 | Verify | [POS] Reset All My Data restores seed values | Balances $4,250.00 and $12,800.00; 18 transactions; isolated environment only |

## SESS - Session and navigation

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| SESS-001 | P1 | Verify | [POS] Logout returns to the login page | Navigates to `/bank/login` |
| SESS-002 | P1 | Verify | [SEC] After logout, browser Back does not show dashboard data | Dashboard not displayed; redirect to login |
| SESS-003 | P1 | Verify | [SEC] Each protected route redirects to login when signed out | Redirect for `/bank/dashboard`, `/bank/accounts`, `/bank/transfer`, `/bank/send-money`, `/bank/bill-pay`, `/bank/transactions`, `/bank/apply-loan`, `/bank/notifications`, `/bank/profile`, `/bank/test-cases` |
| SESS-004 | P2 | Verify | [POS] Sidebar highlights the current page | Active item matches the page |
| SESS-005 | P2 | Verify | [SEC] Session expires after inactivity | Protected pages require sign-in again after the timeout (timeout to confirm) |
| SESS-006 | P3 | Verify | [EDGE] Logout in one tab is reflected in another open tab | Second tab no longer shows protected data after its next action |
| SESS-007 | P3 | Verify | [NEG] Unknown route shows a not-found page | Not-found page; no data leak |

## API

Endpoint names and request bodies were not captured during exploration. Each scenario states the operation and the contract it must meet. Map each to its endpoint once network traffic is captured.

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| API-001 | P1 | Verify | [API] Sign-in with valid credentials returns success and a session credential | Success status; session set; no password in the response |
| API-002 | P1 | Verify | [API] Sign-in with a wrong password returns an authentication failure | Authentication-failure status; generic message |
| API-003 | P1 | Verify | [API] Sign-in with an unknown username returns the same failure shape as API-002 | Same status and message shape |
| API-004 | P2 | Verify | [API] Sign-in with missing fields returns a validation error | Validation status; field-level error |
| API-005 | P1 | Verify | [API] Accounts request with a valid session returns both accounts | Two accounts; masked numbers only; balances match ACC-001 |
| API-006 | P1 | Verify | [API] Accounts request without a session is rejected | Unauthorized status; no account data |
| API-007 | P2 | Verify | [API] Transactions request returns 10 items per page and a total of 18 | Page 1 has 10 items; total 18; page 2 has 8 |
| API-008 | P2 | Verify | [API] Transactions request with invalid paging values is rejected or defaulted | Validation error or documented default; no server error |
| API-009 | P1 | Verify | [API] Valid transfer request succeeds and updates both balances | Success status; new transaction; balances updated consistently |
| API-010 | P1 | Verify | [API] Transfer above available funds fails without changing balances | Failure status; balances unchanged; no transaction |
| API-011 | P1 | Verify | [API] Transfer with the same source and destination fails | Validation failure; no change |
| API-012 | P2 | Verify | [API] Transfer with zero, negative or non-numeric amount fails | Validation failure per amount |
| API-013 | P2 | Verify | [API] Transfer from a frozen account is forbidden | Forbidden status; no change |
| API-014 | P2 | Verify | [API] Amounts are returned with two decimal places | Decimal precision consistent across accounts, transactions and loans |
| API-015 | P2 | Verify | [API] Loan list filters return the same rows as the UI | Results match LOAN-004 and LOAN-001 |
| API-016 | P2 | Verify | [API] Marking a notification read twice is idempotent | Same final state; no error on the second call |
| API-017 | P3 | Verify | [API] Error responses use a consistent structure across endpoints | Same error fields and types on every failing endpoint |
| API-018 | P3 | Verify | [API] Slow user responses complete within the agreed threshold | Response time under the threshold for `slow_user` |
| API-019 | P1 | Ready | [API] The session endpoint responds 200 with a JSON body | `GET /api/auth/get-session` returns status 200 and a JSON content type. Status 200 is observed in `e2e/scripts/capture/network-output.json`. |

## SEC - Security

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| SEC-001 | P1 | Ready | [SEC] Sign-in failure does not reveal whether a username exists | Same banner for a wrong password (observed); unknown username to confirm (LOGIN-004) |
| SEC-002 | P1 | Verify | [SEC] Password is not placed in the URL or in the page after sign-in | No credentials in URL or query string; POST used for sign-in |
| SEC-003 | P1 | Verify | [SEC] Repeated failed sign-ins trigger lockout or rate limiting | After the defined number of failures, further attempts are blocked for a period |
| SEC-004 | P1 | Verify | [SEC] Script payload in the username field is rendered as text | Payload shown as text; not executed; use a non-dialog check |
| SEC-005 | P1 | Verify | [SEC] SQL-style payload in the username field does not bypass sign-in | Sign-in fails with the incorrect-credentials banner |
| SEC-006 | P2 | Verify | [SEC] Script payload in Transfer memo and Send Money note is stored and rendered as text | Escaped on Transactions and Notifications |
| SEC-007 | P1 | Verify | [SEC] Changing an account identifier to another user's account is refused | Not-found or forbidden response; no data for another user |
| SEC-008 | P2 | Verify | [SEC] Session cookie uses HttpOnly, Secure and SameSite attributes | Attributes present (verify in browser tools) |
| SEC-009 | P2 | Verify | [SEC] Change Password requires the current password on the server | Server rejects a request without a correct current password, even if the UI is bypassed |
| SEC-010 | P2 | Verify | [SEC] Full account numbers and passwords are not present in page source, console or client storage | Only masked numbers appear; no passwords |
| SEC-011 | P3 | Verify | [SEC] Application responses include anti-framing headers | `X-Frame-Options` or `frame-ancestors` present |
| SEC-012 | P2 | Defect candidate | [SEC] Test credentials are not displayed on the public sign-in page | Credentials panel on `/bank/login` shows passwords; expected to be removed outside a test environment |
| SEC-013 | P2 | Verify | [SEC] Reset All My Data requires authentication and is not triggerable cross-site | Request without a session or from another origin is rejected (isolated environment only) |
| SEC-014 | P3 | Verify | [SEC] Logout invalidates the server session | Session credential no longer accepted after logout |
| SEC-015 | P3 | Verify | [SEC] Very long username or password is rejected without a server error | Validation message or truncation; no error page |
| SEC-016 | P1 | Verify | [SEC] Transfer amount and account fields are validated server-side when client checks are bypassed | Server rejects zero, negative, over-balance and same-account requests even if the browser's checks are skipped |
| SEC-017 | P2 | Verify | [SEC] Send Money and Bill Pay amounts are validated server-side when client checks are bypassed | Server rejects invalid amounts and unknown payee or biller IDs |
| SEC-018 | P3 | Verify | [SEC] Loan application fields are validated server-side | Server rejects invalid term, amount and type values |
| SEC-019 | P3 | Verify | [SEC] Script payload in Profile name fields is rendered as text | Payload shown as text on the profile page; not executed |

---

## Scenario coverage check

- By tag: POS 67, NEG 34, EDGE 20, API 19, SEC 25 (total 165)
- By priority: P1 57, P2 76, P3 32
- By status: Ready 35, Verify 124, Defect candidate 6

Every module in the exploration report has at least one `[POS]` scenario. Every module that accepts input has at least one `[NEG]` and one `[SEC]` scenario. Dashboard and Notifications have no input fields and no `[NEG]` scenario; Dashboard's only security coverage is through the session and API scenarios. Accounts' only security scenario is ACC-006 (masking).

Open items to resolve during exploration before automation:

1. Behavior for the Verify items (for example, the review steps, add-payee and add-biller flows, locked and frozen roles).
2. API endpoint names and request/response shapes (network capture is not part of `qa-explore` yet).
3. Confirm the six defect candidates: LOGIN-009, DASH-004, NOTIF-005, LOAN-002, TXN-013 and SEC-012.
