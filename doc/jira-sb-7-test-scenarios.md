# Jira SB-7 - Test Scenarios

- Source: doc/jira-sb-7-context.md (ticket SB-7, "Submit a Bill Payment") and doc/jira-sb-7-app-mapping.md (live app, 2026-12-02)
- Ticket tag for automation: `@SB-7`. Every ID carries the prefix `SB-7-`.
- Mapping result: all 7 acceptance criteria behave as required, so the scenarios that restate them are `Ready` with the observed text. Scenarios that go beyond what the mapping observed are `Verify`. One scenario is a `Defect candidate`. The product-owner questions stay open (see "Open questions").
- Legend: [.claude/skills/qa-scenarios/legend.md](../.claude/skills/qa-scenarios/legend.md)
- Status of this file: approved, all 21 scenarios as written (approval "Approve all 21" given by the user, 2026-12-02). Measurement run: no Jira comment and no ticket move.

## Summary counts

| Tag | P1 | P2 | P3 | Total |
|---|---|---|---|---|
| [POS] | 4 | 6 | 0 | 10 |
| [NEG] | 0 | 4 | 0 | 4 |
| [EDGE] | 0 | 1 | 4 | 5 |
| [API] | 0 | 0 | 0 | 0 |
| [SEC] | 0 | 2 | 0 | 2 |
| Total | 4 | 13 | 4 | 21 |

Status: Ready 20, Verify 0, Defect candidate 1. (12 moved from Verify to Ready after qa-verify, doc/jira-sb-7-verification-2026-12-02-1949.md, approved 2026-12-02.)

## Preconditions and test data

- App: https://qaplayground.com/bank/, route `bill-pay`. Confirmation route `bill-pay/confirmation`.
- Default precondition "signed in": the saved `standard_user` session, fresh seed state, starting on `/bank/bill-pay`.
- Accounts (standard_user): Everyday Checking $4,250.00 (`acc-checking-1`), High-Yield Savings $12,800.00.
- Billers (10): City Electric Co. (ACC-0042), Metro Water Utility (ACC-7731), FastNet Internet (ACC-2219), Pacific Gas & Power (ACC-3345), Skyline Cable TV (ACC-5567), Verizon Wireless (ACC-8890), SafeGuard Insurance (ACC-1123), GreenWaste Disposal (ACC-4456), StreamMax (ACC-9901), AT&T Landline (ACC-1145).
- Sample payment: Everyday Checking, City Electric Co., amount 25.50, memo "December power bill". Future date: any date after the run date, for example run date + 8 days.
- Payments change only the app's browser-held state. No scenario here is destructive.

## Bill Pay

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| SB-7-BILLPAY-001 | P1 | Ready | [POS] Pay a Bill page shows every field and both actions (AC1-AC6) | Heading "Pay a Bill", subtitle "Pay utilities and services". Labels "From Account", "Biller", "Amount", "Payment Date", "Memo (optional)". Buttons "Review Payment" and "Cancel". Helper text "Scheduling a future date will queue the payment." |
| SB-7-BILLPAY-002 | P2 | Ready | [POS] From Account dropdown lists both accounts with balances (AC1) | Options "Everyday Checking — $4,250.00" and "High-Yield Savings — $12,800.00", nothing else. |
| SB-7-BILLPAY-003 | P2 | Ready | [POS] Biller field lists all ten billers on focus (AC2) | Ten options, each with name and reference, as listed in test data, for example "City Electric Co." with "Ref: ACC-0042". |
| SB-7-BILLPAY-004 | P1 | Ready | [POS] Typing in the Biller field narrows the list to matching billers (AC2) | After typing "elec" one option remains: "City Electric Co." with "Ref: ACC-0042". |
| SB-7-BILLPAY-005 | P2 | Ready | [POS] Selecting a biller shows it in a summary (AC2) | Summary reads "City Electric Co. — Ref: ACC-0042". The search input is empty. |
| SB-7-BILLPAY-006 | P2 | Ready | [POS] Payment Date defaults to today and accepts another date (AC4) | The date field holds today's date on load (2026-12-02 in the mapping run). Entering a later date keeps that value. |
| SB-7-BILLPAY-007 | P1 | Ready | [POS] Review Payment with all fields filled opens the Confirm Bill Payment dialog (AC1-AC6) | URL stays `/bank/bill-pay`. Dialog "Confirm Bill Payment" shows From "Everyday Checking", Biller "City Electric Co.", Reference "ACC-0042", Amount "$25.50", Payment Date as entered. Buttons "Cancel", "Confirm Payment", "Close". The memo is not shown in the dialog. |
| SB-7-BILLPAY-008 | P1 | Ready | [POS] Confirming a future-dated payment shows Payment Scheduled and does not debit (AC7) | URL `/bank/bill-pay/confirmation`. Heading "Payment Scheduled", text "Your bill payment has been submitted.", a reference number, and details From "Everyday Checking", Biller "City Electric Co.", Amount "$25.50", Payment Date "Dec 10, 2026" for a 2026-12-10 date, Memo "December power bill". Everyday Checking stays at 4250 and the transaction count does not change. |
| SB-7-BILLPAY-009 | P2 | Ready | [POS] Payment without a memo can be reviewed and confirmed (AC5) | Memo is optional: the dialog opens and the confirmation page shows "Payment Scheduled" with From, Biller, Amount and Payment Date. The Memo row is not shown. |
| SB-7-BILLPAY-010 | P2 | Ready | [NEG] Review Payment with every field empty is rejected | No dialog opens. The message "Please select an account." appears. Only this first error shows. |
| SB-7-BILLPAY-011 | P2 | Ready | [NEG] Review Payment without a biller is rejected | No dialog opens. The message "Please select a biller." appears. |
| SB-7-BILLPAY-012 | P2 | Ready | [NEG] Amount of zero or a negative number is rejected (AC3) | For an amount of 0 or -5: no dialog opens and "Please enter a valid amount." appears. |
| SB-7-BILLPAY-013 | P2 | Ready | [NEG] Amount above the account balance is rejected | Review Payment opens the dialog showing "$5,000.00". Confirm Payment closes it and shows "Insufficient funds. Available balance: $4,250.00." on the form. Everyday Checking stays 4250 and the transaction count stays 18. |
| SB-7-BILLPAY-014 | P2 | Ready | [EDGE] A past payment date is rejected or handled with a message (AC4) | For a past date (2026-11-01): no dialog opens and "Payment date cannot be in the past." appears. |
| SB-7-BILLPAY-015 | P3 | Ready | [EDGE] Biller search with no match shows an empty result state | After typing "zzzz" no biller option is listed and the text `No billers match "zzzz".` appears. |
| SB-7-BILLPAY-016 | P3 | Ready | [EDGE] Cancel in the review dialog closes it, keeps the form values and makes no payment | The dialog closes. The form keeps amount "10", date "2026-12-10", memo "keep me" and the biller summary "City Electric Co. — Ref: ACC-0042". URL stays `/bank/bill-pay`. Balance stays 4250 and the transaction count stays 18. |
| SB-7-BILLPAY-017 | P3 | Ready | [EDGE] Amount with more than two decimals (for example 10.555) | An amount of 10.555 is rounded to "$10.56" in both the dialog and the confirmation page. Balance stays 4250 (future date). |
| SB-7-BILLPAY-018 | P2 | Defect candidate | [POS] After choosing an account, the control shows its name (AC1) | Ticket: the user selects a source account. Observed: the control shows the id "acc-checking-1", while the options, dialog and confirmation use "Everyday Checking". Expected: the control shows "Everyday Checking" (question 1). |
| SB-7-BILLPAY-019 | P3 | Ready | [EDGE] Opening the confirmation route directly with no payment made | Opening `/bank/bill-pay/confirmation` directly redirects to `/bank/bill-pay` and shows the empty form without an error. |

## Security

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| SB-7-SEC-001 | P2 | Ready | [SEC] Markup in the memo is shown as plain text on the confirmation page (AC5) | The memo `<b>x</b>` shows as the text `<b>x</b>`. The markup is escaped (`&lt;b&gt;x&lt;/b&gt;`) and no `b` element exists. |
| SB-7-SEC-002 | P2 | Ready | [SEC] Opening `/bank/bill-pay` without a session returns the user to sign-in | With the app state and cookies cleared, opening `/bank/bill-pay` lands on `/bank/login` ("Sign in to your account"). The bill form is not shown. |

## API

No `[API]` scenarios. The only request seen while paying a bill is `GET /api/auth/get-session`, which belongs to sign-in. Bill payment itself is client-side only. Rules are checked in the UI and through the `appState` fixture.

## Open questions

| # | Affects | Question |
|---|---|---|
| 1 | SB-7-BILLPAY-018 | After choosing an account the control shows "acc-checking-1". Should it show "Everyday Checking"? |
| 2 | SB-7-BILLPAY-007 | Should the review dialog show the memo? |
| 3 | SB-7-BILLPAY-012, 013, 017 | Amount rules: zero, negative, above balance, more than two decimals, maximum. |
| 4 | SB-7-BILLPAY-014 | Is a past payment date allowed, and what message appears? |
| 5 | SB-7-BILLPAY-010, 011 | Which fields are required, and what message shows for each? |
| 6 | SB-7-BILLPAY-008 | Where does the user see a queued payment later, and when is the balance debited? |
| 7 | SB-7-BILLPAY-015 | What does the Biller field show with no match, and what does the Add button do? |
| 8 | SB-7-BILLPAY-008 | Does a payment dated today show "Payment Scheduled" or a different heading? |

## Scenario coverage check

| Criterion | Scenarios |
|---|---|
| AC1 | SB-7-BILLPAY-001, 002, 007, 018 |
| AC2 | SB-7-BILLPAY-001, 003, 004, 005, 011, 015 |
| AC3 | SB-7-BILLPAY-001, 007, 012, 013, 017 |
| AC4 | SB-7-BILLPAY-001, 006, 014 |
| AC5 | SB-7-BILLPAY-001, 008, 009, SB-7-SEC-001 |
| AC6 | SB-7-BILLPAY-001, 007, 010, 016 |
| AC7 | SB-7-BILLPAY-008 |

Each module that accepts input has at least one `[POS]`, one `[NEG]` and one `[SEC]` scenario.
