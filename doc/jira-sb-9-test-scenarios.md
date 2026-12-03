# Jira SB-9 - Test Scenarios

- Source: doc/jira-sb-9-context.md (ticket SB-9, "Send Money") and doc/jira-sb-9-app-mapping.md (live app, 2026-12-03)
- Ticket tag for automation: `@SB-9`. Every ID carries the prefix `SB-9-`.
- Mapping result: AC1, AC4, AC5, AC6 and AC7 behave as required, so their scenarios are `Ready` with the observed text. AC2 and AC3 behave differently (the selected value shows an internal ID), so that scenario is a `Defect candidate`. The product-owner questions stay open (see "Open questions").
- Scope: limited to 5 scenarios by the skill's rule; scenarios are chosen so that every acceptance criterion is covered.
- Legend: [.claude/skills/qa-scenarios/legend.md](../.claude/skills/qa-scenarios/legend.md)
- Status of this file: approved, all 5 scenarios as written (approval given by the user, 2026-12-03). Titles posted to SB-9 as comment 10014; ticket moved to "TC Creation In Progress".

## Summary counts

| Tag | P1 | P2 | P3 | Total |
|---|---|---|---|---|
| [POS] | 2 | 0 | 0 | 2 |
| [NEG] | 0 | 1 | 0 | 1 |
| [EDGE] | 1 | 0 | 0 | 1 |
| [API] | 0 | 0 | 0 | 0 |
| [SEC] | 0 | 0 | 0 | 0 |
| Defect candidate ([POS]) | 0 | 1 | 0 | 1 |
| Total | 3 | 2 | 0 | 5 |

Status: Ready 4, Verify 0, Defect candidate 1.

## Preconditions and test data

- App: https://qaplayground.com/bank/, route `send-money`. Confirmation route `send-money/confirmation`.
- Default precondition "signed in": the saved `standard_user` session, fresh seed state, starting on `/bank/send-money`.
- Accounts (standard_user): Everyday Checking $4,250.00 (`acc-checking-1`), High-Yield Savings $12,800.00.
- Payees (3): Rahul Sharma (Chase Bank), Priya Mehta (Bank of America), Amit Verma (Wells Fargo).
- Seed transactions for standard_user: 18.
- Sample send: Everyday Checking, Priya Mehta, amount 10, note "QA note".
- Sends change only the app's browser-held state. No scenario here is destructive.

## Send Money

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| SB-9-SEND-001 | P1 | Ready | [POS] Send Money page shows the form with every field and both actions (AC1) | Heading "Send Money", subtitle "Pay someone externally". Fields "From Account" ("Select account"), "Payee" ("Select a payee") with an "Add" button, "Amount" with a `$` prefix and placeholder `0.00`, "Note (optional)". Buttons "Review & Send" and "Cancel". |
| SB-9-SEND-002 | P1 | Ready | [POS] Review & Send with account, payee, amount and note opens a review of those details (AC2, AC3, AC4) | From Account options "Everyday Checking — $4,250.00" and "High-Yield Savings — $12,800.00"; Payee options "Rahul Sharma — Chase Bank", "Priya Mehta — Bank of America", "Amit Verma — Wells Fargo". After the sample send is entered, dialog "Confirm Send Money" shows From "Everyday Checking", To "Priya Mehta", Amount "$10.00", Note "QA note", with "Cancel" and "Confirm & Send". URL stays `/bank/send-money` and no balance changes until confirm. |
| SB-9-SEND-003 | P1 | Ready | [EDGE] Sending the full available balance succeeds and updates balance and transactions (AC7) | Everyday Checking, Rahul Sharma, amount 4250, note "QA full balance", confirmed: URL `/bank/send-money/confirmation`, heading "Money Sent Successfully", "Your payment has been processed.", a reference matching `SND-YYYYMMDD-NNNN`, Amount "$4,250.00". Everyday Checking balance becomes 0, High-Yield Savings stays 12800, transactions go from 18 to 19 with a debit of -4250 described "Send Money — Rahul Sharma (QA full balance)". Open question 3. |
| SB-9-SEND-004 | P2 | Ready | [NEG] Review & Send without a From Account or without a Payee is blocked with a message (AC5, AC6) | Empty form: "Please select an account." and no dialog. With Everyday Checking and amount 10 but no payee: "Please select a payee." and no dialog. URL stays `/bank/send-money` in both cases. |
| SB-9-SEND-005 | P2 | Defect candidate | [POS] After choosing an account and a payee, the fields show their names (AC2, AC3) | Ticket: the user selects an account (shown with balance) and a payee (name and bank). Observed: the fields show the IDs "acc-checking-1" and "payee-001", while the options, review and confirmation use "Everyday Checking" and "Rahul Sharma". Expected: the fields show "Everyday Checking" and "Rahul Sharma" (questions 1 and 2). |

## API

None. Every Send Money action is client-side only; the only request is the session check `GET /api/auth/get-session` (mapping, all ACs).

## Security

None in this set because of the 5-scenario limit. Candidates for a later round: markup in the Note shown as plain text on the review and confirmation pages, and `/bank/send-money` without a session returning to sign-in.

## Open questions

| # | Affects | Question |
|---|---|---|
| 1 | SB-9-SEND-005 | After selecting a From Account the field shows "acc-checking-1". Should it show the account name (and balance), as the options do? |
| 2 | SB-9-SEND-005 | After selecting a payee the field shows "payee-001". Should it show the payee name? |
| 3 | SB-9-SEND-003 | The app allows sending the full balance (balance becomes $0.00). Is that the intended outcome, so the test asserts success? |
| 4 | - | An amount above the balance passes Review & Send and is blocked only on Confirm & Send with "Insufficient funds. Available balance: $X.XX." Should it be blocked at Review & Send? |
| 5 | - | Is "+ Add" (Add New Payee) in scope for SB-9? If so, what are its validation rules and messages? |
| 6 | - | Should a successful send add a notification? None is added today. |
| 7 | - | Are there limits (minimum, maximum, decimals) for Amount, or a length limit for Note? |
| 8 | - | Should other roles (frozen_user, overdraft_user) be covered? |

## Scenario coverage check

| AC | Scenarios |
|---|---|
| AC1 | SB-9-SEND-001 |
| AC2 | SB-9-SEND-002, SB-9-SEND-005 |
| AC3 | SB-9-SEND-002, SB-9-SEND-005 |
| AC4 | SB-9-SEND-002 |
| AC5 | SB-9-SEND-004 |
| AC6 | SB-9-SEND-004 |
| AC7 | SB-9-SEND-003 |

Not covered here (5-scenario limit): Amount validation ("Please enter a valid amount." for empty, 0, -5), insufficient funds on confirm, Cancel on the form and in the review dialog, Add New Payee, the new transaction on the Transactions page, and security checks. IDs are unique; every title has one tag; no [SEC] scenario because of the limit.
