# Jira SB-7 - Test Scenarios

- Source: `doc/jira-sb-7-context.md` (ticket SB-7, "Submit a Bill Payment") and `doc/jira-sb-7-app-mapping.md` (live app, 2026-12-02)
- Ticket tag for automation: `@SB-7`. Every ID carries the prefix `SB-7-`.
- Legend: type tag in each scenario title, priority P1-P3, status Ready / Verify / Defect candidate (see [legend](../.claude/skills/qa-scenarios/legend.md)).
- Summary: 16 scenarios; 16 Ready, 0 Verify, 0 Defect candidate.
- Status: approved as written (user approval, 2026-12-02); Verify rows updated from doc/jira-sb-7-verification-2026-12-02-2215.md (approved). Jira: titles posted as comment 10008; SB-7 moved to `TC Creation In Progress` via transition 2 on 2026-12-02.

| Tag | P1 | P2 | P3 | Total |
|---|---:|---:|---:|---:|
| [POS] | 4 | 4 | 0 | 8 |
| [NEG] | 0 | 3 | 1 | 4 |
| [EDGE] | 0 | 2 | 1 | 3 |
| [API] | 0 | 0 | 0 | 0 |
| [SEC] | 0 | 1 | 0 | 1 |
| Total | 4 | 10 | 2 | 16 |

Status: Ready 16, Verify 0, Defect candidate 0.

## Preconditions and test data

- App: SecureBank at `https://qaplayground.com/bank/`, page `/bank/bill-pay` (heading "Pay a Bill").
- Default precondition: signed in as published test user `standard_user`, using the seed state.
- Accounts (seed): "Everyday Checking — $4,250.00", "High-Yield Savings — $12,800.00".
- Billers (seed, name and reference): City Electric Co. (ACC-0042), Metro Water Utility (ACC-7731), FastNet Internet (ACC-2219), Pacific Gas & Power (ACC-3345), Skyline Cable TV (ACC-5567), Verizon Wireless (ACC-8890), SafeGuard Insurance (ACC-1123), GreenWaste Disposal (ACC-4456), StreamMax (ACC-9901), AT&T Landline (ACC-1145).
- Payment date defaults to today and the date control's minimum is today. The helper text reads "Scheduling a future date will queue the payment."
- Payment data is held in browser state (`bank-app-v4`). The app makes no request for a bill payment (only `GET /api/auth/get-session`), so no `[API]` scenarios are included.
- Scenarios that confirm a payment change the browser-held balance; run each from a fresh seed state.

## Bill Pay form (BILL)

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-7-BILL-001 | P1 | Ready | [POS] From Account dropdown lists the user's accounts and allows selecting one | Options "Everyday Checking — $4,250.00" and "High-Yield Savings — $12,800.00" are listed; the chosen account is used in the review dialog (From "Everyday Checking"). | AC1 |
| SB-7-BILL-002 | P1 | Ready | [POS] Biller search filters the list and selecting a result sets the biller | Typing "elec" leaves only "City Electric Co. Ref: ACC-0042"; after selecting it the summary shows "City Electric Co. — Ref: ACC-0042". | AC2 |
| SB-7-BILL-003 | P2 | Ready | [POS] Biller list shows all ten seeded billers before searching | Clicking the Biller field lists the ten billers named in the test data, each with its "Ref:" value. | AC2 |
| SB-7-BILL-004 | P2 | Ready | [POS] Payment amount accepts a decimal value | Entering 25.50 shows "Amount $25.50" in the review dialog. | AC3 |
| SB-7-BILL-005 | P2 | Ready | [POS] Payment date defaults to today and accepts another date | The date field starts at today (2026-12-02 on the mapping date); setting 2026-12-09 shows "Payment Date 2026-12-09" in the review dialog. | AC4 |
| SB-7-BILL-006 | P2 | Ready | [POS] Memo is optional and, when entered, appears on the confirmation page | Entering "Dec bill" shows "Memo Dec bill" on the confirmation page; a payment without a memo can still be reviewed. | AC5 |
| SB-7-BILL-007 | P1 | Ready | [POS] Review Payment opens the Confirm Bill Payment dialog with the entered values | Dialog shows "Confirm Bill Payment", From "Everyday Checking", Biller "City Electric Co.", Reference "ACC-0042", Amount "$25.50", and Cancel and Confirm Payment buttons. | AC6 |
| SB-7-BILL-008 | P2 | Ready | [NEG] Review Payment with required fields empty does not open the dialog and shows a message | Review Payment does not open the dialog and the URL stays `/bank/bill-pay`. An alert shows the first missing field: nothing chosen "Please select an account."; account only "Please select a biller."; account and biller without an amount "Please enter a valid amount." (observed 2026-12-02, corrected after the first verification missed the alert). | AC6; Q3 |
| SB-7-BILL-009 | P2 | Ready | [NEG] Zero or negative amount is rejected | Amount 0 or -5: Review Payment does not open the dialog; the amount field's native validation message is "Value must be greater than or equal to 0.01." | AC3; Q2 |
| SB-7-BILL-010 | P2 | Ready | [NEG] Amount above the selected account's balance is rejected | Amount 4250.01 from Everyday Checking ($4,250.00): Review Payment opens the dialog; after Confirm Payment the page stays on `/bank/bill-pay`, shows "Insufficient funds. Available balance: $4,250.00." and the balance stays 4250. | AC3; Q2 |
| SB-7-BILL-011 | P3 | Ready | [NEG] Past payment date is not accepted | With 2026-12-01 typed in the date field, Review Payment does not open the dialog; the date field's native validation message is "Value must be 02/12/2026 or later." (today is 2026-12-02). | AC4; Q4 |
| SB-7-BILL-012 | P3 | Ready | [EDGE] Biller search with no matching text shows an empty result | Searching "zzz" lists 0 biller options and shows the text `No billers match "zzz".` | AC2 |
| SB-7-BILL-013 | P2 | Ready | [EDGE] Amount at the smallest value (0.01) is accepted | Amount 0.01: the dialog shows "Amount $0.01" (Biller City Electric Co., Reference ACC-0042, Payment Date 2026-12-02). | AC3; Q2 |

## Future-dated payment (BILL)

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-7-BILL-014 | P1 | Ready | [POS] Confirming a future-dated payment shows it as scheduled | After Confirm Payment on 2026-12-09, `/bank/bill-pay/confirmation` shows "Payment Scheduled", a reference like "BILL-20261202-3159", Amount "$25.50", Payment Date "Dec 9, 2026", Memo "Dec bill"; no Dec 9 row appears at the top of Transactions. | AC7 |
| SB-7-BILL-015 | P2 | Ready | [EDGE] Future-dated payment does not debit the account until its date | After confirming 25.50 dated 2026-12-09, Everyday Checking stays 4250, the dashboard shows Total Net Worth "$17,050.00" and Net Change "+$0.00". The account is not debited at scheduling. | AC7; Q5 |

## Security (BILL)

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-7-BILL-016 | P2 | Ready | [SEC] Memo containing markup is shown as plain text | Memo `<b>x</b>` appears on the confirmation page as the escaped text `&lt;b&gt;x&lt;/b&gt;` with 0 `b` elements, under the title "Payment Scheduled". | AC5 |

## Open questions (from the app mapping, not answered)

- Q1 (AC1): the From Account trigger shows the raw ID "acc-checking-1" after selection. Which text is intended? Affects BILL-001; the scenario asserts the review dialog, not the trigger.
- Q2 (AC3): minimum and maximum amount, decimals, zero, negative and over-balance behavior. Affects BILL-009, 010, 013.
- Q3 (AC6): the ticket names no message for empty required fields; the app shows "Please select an account.", "Please select a biller." and "Please enter a valid amount.". Confirm these are intended. Affects BILL-008.
- Q4 (AC4): rule for past dates. Affects BILL-011.
- Q5 (AC7): debit timing, where queued payments are listed, cancellation. Affects BILL-015.
- Q6 (AC5): memo maximum length, and whether the review dialog should show it.
- Q7 (AC2): whether the "Add" biller button is in scope.

## Scenario coverage check

| AC | Scenarios |
|---|---|
| AC1 | BILL-001 |
| AC2 | BILL-002, 003, 012 |
| AC3 | BILL-004, 009, 010, 013 |
| AC4 | BILL-005, 011 |
| AC5 | BILL-006, 016 |
| AC6 | BILL-007, 008 |
| AC7 | BILL-014, 015 |

Not covered: the "Add" biller flow (Q7), same-day payment posting (covered by SB-5), and other roles.
