# Jira SB-5 - Test Scenarios

- Source: doc/jira-sb-5-context.md (ticket SB-5, "Dashboard Overview and Quick Actions") and doc/jira-sb-5-app-mapping.md (live app, 2026-12-01)
- Ticket tag for automation: `@SB-5`. Every ID carries the prefix `SB-5-`.
- Mapping result: all 7 acceptance criteria behave as required, so the scenarios that restate them are `Ready` with the observed text. The scenarios that go beyond what the mapping observed are `Verify`. The product-owner questions are kept open (see "Open questions").
- Legend: type tag in each title, priority P1-P3, status Ready / Verify / Defect candidate (see Legend).
- Status of this file: approved, all 26 scenarios as written (approval "Approve all 26" given by the user in a question dialog, 2026-12-01). Jira: scenario titles posted to SB-5 as comment 10004 (2026-12-01 23:46 +0530), then SB-5 moved to `TC Creation In Progress` (transition 2, "In Test Cases Creation").

## Summary counts

| Tag | P1 | P2 | P3 | Total |
|---|---|---|---|---|
| [POS] | 6 | 9 | 0 | 15 |
| [NEG] | 0 | 1 | 0 | 1 |
| [EDGE] | 0 | 2 | 5 | 7 |
| [API] | 0 | 0 | 0 | 0 |
| [SEC] | 0 | 2 | 1 | 3 |
| Total | 6 | 14 | 6 | 26 |

Status: Ready 24, Verify 2, Defect candidate 0. (9 moved from Verify to Ready after qa-verify, doc/jira-sb-5-verification-2026-12-01-2357.md, approved 2026-12-01.)

## Legend

| Tag | Meaning |
|---|---|
| `[POS]` | Positive: valid input, expected success path |
| `[NEG]` | Negative: invalid input, failure handling, rejected actions |
| `[EDGE]` | Edge: boundaries, empty or extreme values, unusual state, timing |
| `[API]` | API: request/response contract at the service layer |
| `[SEC]` | Security: authentication, authorization, injection, data exposure, session handling |

| Priority | Meaning |
|---|---|
| `P1` | Critical. Smoke suite. Blocks release if failing. |
| `P2` | Important. Regression suite. |
| `P3` | Extended. Full regression or on demand. |

| Status | Meaning |
|---|---|
| `Ready` | Expected result observed in the app mapping run (AC named in Trace) |
| `Verify` | Not yet observed. `qa-verify` confirms it before automation |
| `Defect candidate` | Observed behavior conflicts with the ticket |

## Preconditions and test data

- App: https://qaplayground.com/bank/ (route `dashboard`). Module routes: `transfer`, `send-money`, `bill-pay`, `apply-loan`, `transactions`, `accounts`, `notifications`, `profile`, `test-cases`.
- Default precondition "signed in": the saved `standard_user` session, fresh seed state, landing on `/bank/dashboard`.
- Test users (published on the login page; only these are used):
  - `standard_user`: first name "Alex"; accounts Everyday Checking 4,250.00 and High-Yield Savings 12,800.00 (sum 17,050.00); 4 notifications, 2 unread.
  - `overdraft_user`: first name "Casey"; Checking -342.18, Savings 1,250.00 (sum 907.82).
  - `slow_user`: 2,500 ms load delay.
- Seed transactions for `standard_user` are dated 2026-04-20 to 2026-06-22, so in any later month there is no current-month activity.
- Observed text (app mapping):
  - Welcome: "Welcome back, Alex"; subtitle "Here's your financial overview."
  - Cards: "Total Net Worth" "$17,050.00" "Across 2 accounts"; "Net Change" "+$0.00" "This month"; "Income" "+$0.00" "This month"; "Expenses" "-$0.00" "This month".
  - Quick actions heading "Quick Actions"; links "Transfer Money", "Send Money", "Pay a Bill", "Apply for Loan", "Transactions".
  - Module headings: "Transfer Money", "Send Money", "Pay a Bill", "Apply for a Loan", "Transactions".
  - Sidebar groups "Main" (Dashboard, Accounts, Transfer, Send Money, Bill Pay, Transactions, Apply Loan) and "Account" (Notifications, Profile, Test Cases).
  - Notifications: top bar link name "Notifications — 2 unread", badge "2"; sidebar badge "2" (name "2 unread notifications"). With zero unread, both badges are absent.
- All dashboard data is client-side (`bank-app-v4` in `localStorage`). The only app request is `GET /api/auth/get-session` on load, so there are no `[API]` scenarios for this ticket.
- Security payload (non-executing, asserted as text, no dialogs): `<b>sb5</b>`.
- `@mutating` scenarios change the browser-held state only; each test context starts from the seed session.

## Dashboard overview

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-5-DASH-001 | P1 | Ready | [POS] Dashboard shows a welcome message with the signed-in user's first name | Heading "Welcome back, Alex" and subtitle "Here's your financial overview." | AC1 |
| SB-5-DASH-002 | P1 | Ready | [POS] Dashboard shows the four financial summary cards | Four cards in order: "Total Net Worth", "Net Change" ("This month"), "Income" ("This month"), "Expenses" ("This month") | AC2 |
| SB-5-DASH-003 | P1 | Ready | [POS] Total Net Worth equals the combined balance of the user's accounts | "$17,050.00" (4,250.00 + 12,800.00 read from app state) with caption "Across 2 accounts" | AC3 |
| SB-5-DASH-004 | P3 | Ready | [EDGE] Monthly cards show zero when the user has no transactions this month | Net Change "+$0.00", Income "+$0.00", Expenses "-$0.00" (see question 5 on "-$0.00") | AC2 |
| SB-5-DASH-005 | P2 | Ready | [POS] Paying a bill this month is counted in Expenses and Net Change (@mutating) | After paying City Electric Co. 50.00 from Everyday Checking (today's date), Total Net Worth "$17,000.00", Net Change "-$50.00", Income "+$0.00", Expenses "-$50.00" | AC2, AC3, question 4 |
| SB-5-DASH-006 | P2 | Ready | [POS] Transfer between the user's own accounts leaves Total Net Worth unchanged (@mutating) | After a 100.00 transfer from Everyday Checking to High-Yield Savings, Total Net Worth stays "$17,050.00"; Net Change "+$0.00", Income "+$100.00", Expenses "-$100.00" (transfer counted on both sides; question 4 open) | AC3, question 4 |
| SB-5-DASH-007 | P2 | Ready | [EDGE] Total Net Worth nets a negative (overdrawn) balance | `overdraft_user` sees Total Net Worth "$907.82" (-342.18 + 1,250.00) with "Across 2 accounts" | AC3, question 6 |
| SB-5-DASH-008 | P2 | Verify | [SEC] Opening the dashboard signed out redirects to the login page | With an empty session, `/bank/dashboard` lands on `/bank/login`; no balances shown | AC1 (logged-in precondition) |
| SB-5-DASH-009 | P2 | Ready | [SEC] Dashboard shows only the signed-in user's name and balances | `overdraft_user` sees "Welcome back, Casey", "$907.82" and their own recent transactions; Alex's name and "$17,050.00" are not shown | AC1, AC3 |
| SB-5-DASH-010 | P3 | Ready | [SEC] Markup in the profile first name is rendered as text in the welcome message | With first name `<b>sb5</b>` in app state, the heading text is "Welcome back, <b>sb5</b>" and contains no `b` element | AC1 |
| SB-5-DASH-011 | P3 | Verify | [EDGE] Dashboard for a slow-loading user shows a loading state, then the cards | `slow_user` sees a loading state for about 2.5 s, then the four cards with correct values | AC2 |

## Quick actions

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-5-QUICK-001 | P1 | Ready | [POS] Dashboard shows the five quick actions | Section "Quick Actions" with "Transfer Money", "Send Money", "Pay a Bill", "Apply for Loan", "Transactions" in that order | AC4 |
| SB-5-QUICK-002 | P2 | Ready | [POS] Transfer Money quick action opens the Transfer module | URL `/bank/transfer`, heading "Transfer Money" | AC5 |
| SB-5-QUICK-003 | P2 | Ready | [POS] Send Money quick action opens the Send Money module | URL `/bank/send-money`, heading "Send Money" | AC5 |
| SB-5-QUICK-004 | P2 | Ready | [POS] Pay a Bill quick action opens the Bill Pay module | URL `/bank/bill-pay`, heading "Pay a Bill" | AC5 |
| SB-5-QUICK-005 | P2 | Ready | [POS] Apply for Loan quick action opens the Apply Loan module | URL `/bank/apply-loan`, heading "Apply for a Loan" | AC5 |
| SB-5-QUICK-006 | P2 | Ready | [POS] Transactions quick action opens the Transactions module | URL `/bank/transactions`, heading "Transactions" | AC5 |
| SB-5-QUICK-007 | P3 | Ready | [EDGE] Browser back from a quick-action module returns to the dashboard | URL `/bank/dashboard`, heading "Welcome back, Alex" | AC5 |

## Sidebar navigation

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-5-NAV-001 | P1 | Ready | [POS] Sidebar shows the ten navigation options | "Dashboard", "Accounts", "Transfer", "Send Money", "Bill Pay", "Transactions", "Apply Loan" under "Main"; "Notifications", "Profile", "Test Cases" under "Account" | AC6 |
| SB-5-NAV-002 | P2 | Ready | [POS] Each sidebar option opens its page | Each link opens its route with heading: Dashboard "Welcome back, Alex", Accounts "My Accounts", Transfer "Transfer Money", Send Money "Send Money", Bill Pay "Pay a Bill", Transactions "Transactions", Apply Loan "Apply for a Loan", Notifications "Notifications", Profile "Profile & Settings", Test Cases "Automation Test Cases" | AC6 |
| SB-5-NAV-003 | P3 | Ready | [EDGE] Sidebar keeps the same options on other pages | On `/bank/accounts` the same ten options are shown in the same order | AC6 |

## Notifications count

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-5-NOTIF-001 | P1 | Ready | [POS] Unread notification count is shown when unread notifications exist | Top bar badge "2" (link name "Notifications — 2 unread") and sidebar badge "2", equal to the unread count in app state | AC7 |
| SB-5-NOTIF-002 | P2 | Ready | [EDGE] No count is shown when all notifications are read | With every notification read, both badges are absent; link text "Notifications" | AC7 |
| SB-5-NOTIF-003 | P2 | Ready | [POS] Reading a notification lowers the count (@mutating) | After "Mark read" on "Transfer Completed" on the Notifications page, both badges show "1"; top bar link name "Notifications — 1 unread"; page text "1 unread notification" | AC7 |
| SB-5-NOTIF-004 | P3 | Ready | [EDGE] Count with many unread notifications | With 12 unread in app state, both badges show "12" (no cap); link names "Notifications — 12 unread" and "12 unread notifications" (question 7 open) | AC7, question 7 |
| SB-5-NOTIF-005 | P2 | Ready | [NEG] Read notifications are not counted | Seed has 4 notifications, 2 read; badges show "2", not "4" | AC7 |

## API

None. The dashboard, quick actions, sidebar and notification count are client-side only (app mapping, Network: only `GET /api/auth/get-session`).

## Security

SB-5-DASH-008, SB-5-DASH-009 and SB-5-DASH-010 above.

## Open questions

From the app mapping, kept open. Scenarios that depend on an answer are listed.

| # | AC | Question | Affects |
|---|---|---|---|
| 1 | All | The ticket is typed Bug but reads as a story and every criterion already behaves as required. Is there a specific defect, or should it be retyped as a Story? | all |
| 2 | AC1 | First name ("Welcome back, Alex"), full name, or username? | DASH-001, DASH-009 |
| 3 | AC2 | Labels are "Net Change" / "Income" / "Expenses" with a "This month" caption. Acceptable for "Net Change (This Month)"? | DASH-002 |
| 4 | AC2 | How are Income, Expenses and Net Change calculated; do own-account transfers count? | DASH-005, DASH-006 |
| 5 | AC2 | Expenses shows "-$0.00" with no expenses. Is "$0.00" expected? | DASH-004 |
| 6 | AC3 | Should a negative balance be subtracted (907.82 for overdraft_user)? Do loans count? | DASH-007 |
| 7 | AC7 | Count in both top bar and sidebar? Any cap for many unread? | NOTIF-001, NOTIF-004 |
| 8 | AC6 | Is "Test Cases" part of the banking sidebar requirement? | NAV-001 |

## Scenario coverage check

| AC | Scenarios |
|---|---|
| AC1 | DASH-001, DASH-008, DASH-009, DASH-010 |
| AC2 | DASH-002, DASH-004, DASH-005, DASH-011 |
| AC3 | DASH-003, DASH-005, DASH-006, DASH-007, DASH-009 |
| AC4 | QUICK-001 |
| AC5 | QUICK-002 to QUICK-007 |
| AC6 | NAV-001 to NAV-003 |
| AC7 | NOTIF-001 to NOTIF-005 |

- Every criterion has at least one `Ready` scenario.
- `[NEG]`: the dashboard takes no user input, so negatives are limited to NOTIF-005; the access and data-isolation negatives are tagged `[SEC]` (DASH-008, DASH-009).
- `[API]`: none, by the Network rule.
- No destructive scenarios. `@mutating` ones (DASH-005, DASH-006, NOTIF-003) change only the browser-held state of their own test context.
- Not in scope (not in the ticket): Recent Transactions section, dark mode toggle, Logout, mobile layout.
