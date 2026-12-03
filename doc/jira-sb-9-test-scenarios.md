# Jira SB-9 - Test Scenarios

- Source: `doc/jira-sb-9-context.md` (ticket SB-9, "Send Money") and `doc/jira-sb-9-app-mapping.md` (live app, 2026-12-03)
- Ticket tag for automation: `@SB-9`. Every ID carries the prefix `SB-9-`.
- Legend: type tag in each scenario title, priority P1-P3, status Ready / Verify / Defect candidate (see [legend](../.claude/skills/qa-scenarios/legend.md)).
- Summary: 25 scenarios; 21 Ready, 0 Verify, 4 Defect candidate.
- Status: approved as written (user approval, 2026-12-03). Jira: titles posted as comment 10012; SB-9 moved to `TC Creation In Progress` via transition 2 on 2026-12-03. Verification applied (user approval, 2026-12-03): `doc/jira-sb-9-verification-2026-12-03-2050.md`.

| Tag | P1 | P2 | P3 | Total |
|---|---:|---:|---:|---:|
| [POS] | 3 | 6 | 3 | 12 |
| [NEG] | 2 | 2 | 1 | 5 |
| [EDGE] | 0 | 2 | 3 | 5 |
| [API] | 0 | 0 | 0 | 0 |
| [SEC] | 0 | 2 | 1 | 3 |
| Total | 5 | 12 | 8 | 25 |

## Preconditions and test data

- App: SecureBank at `https://qaplayground.com/bank/`, page `/bank/send-money` (sidebar "Send Money", dashboard quick action "Send Money / Pay someone externally").
- Default precondition: signed in as published test user `standard_user`, from the seed state, on `/bank/send-money`.
- Seed accounts: Everyday Checking $4,250.00, High-Yield Savings $12,800.00.
- Seed payees: Rahul Sharma — Chase Bank (shown masked as `****6789` after selection), Priya Mehta — Bank of America, Amit Verma — Wells Fargo.
- Default valid send: Everyday Checking, Rahul Sharma, amount 10, note "Dinner".
- Every send changes only browser-held state (`bank-app-v4`); each scenario starts from a fresh seed session. No shared data is changed.
- No send API exists: the page makes only the session check `GET /api/auth/get-session`. Balances and transactions are checked in the UI and in client state. No `[API]` scenarios are included.
- Add New Payee is not submitted in these scenarios (scope is open question 8).

## Send Money

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-9-SEND-001 | P1 | Ready | [POS] Send Money page shows its heading and the full form | Heading "Send Money", subtitle "Pay someone externally"; fields "From Account" ("Select account"), "Payee" ("Select a payee") with "Add", "Amount" with "$" and placeholder "0.00", "Note (optional)"; buttons "Review & Send" and "Cancel". | AC1 |
| SB-9-SEND-002 | P2 | Ready | [POS] From Account list shows the user's accounts with balances | Options "Everyday Checking — $4,250.00" and "High-Yield Savings — $12,800.00". | AC2 |
| SB-9-SEND-003 | P2 | Defect candidate | [POS] Selected From Account is shown by its name | After choosing Everyday Checking, the field should show "Everyday Checking". Observed: it shows the internal ID "acc-checking-1". Open question 1. | AC2 |
| SB-9-SEND-004 | P2 | Ready | [POS] Payee list shows saved payees with name and bank | Options "Rahul Sharma — Chase Bank", "Priya Mehta — Bank of America", "Amit Verma — Wells Fargo". | AC3 |
| SB-9-SEND-005 | P2 | Defect candidate | [POS] Selected payee is shown by its name | After choosing Rahul Sharma, the field should show "Rahul Sharma". Observed: it shows the internal ID "payee-001" (with "Chase Bank · ****6789" below). Open question 2. | AC3 |
| SB-9-SEND-006 | P1 | Ready | [POS] Review & Send with valid details and a note opens the review with those details | Dialog "Confirm Send Money" shows From "Everyday Checking", To "Rahul Sharma", Amount "$10.00", Note "Dinner", with "Cancel" and "Confirm & Send"; URL stays `/bank/send-money`; no balance change yet. | AC4 |
| SB-9-SEND-007 | P1 | Ready | [POS] Confirm & Send completes the payment and updates balance and transactions | URL `/bank/send-money/confirmation`; "Money Sent Successfully", "Your payment has been processed."; reference number in the form `SND-YYYYMMDD-NNNN`; details From Everyday Checking, To Rahul Sharma, Amount $10.00, today's date, Note Dinner. Everyday Checking balance 4250 -> 4240; one new debit transaction "Send Money — Rahul Sharma (Dinner)", amount -10. Open questions 4 and 5. | AC4 |
| SB-9-SEND-008 | P2 | Ready | [POS] Review without a note sends without a Note row | With no note, the review shows From, To and Amount and no Note row; Confirm & Send succeeds. | AC4 (optional note) |
| SB-9-SEND-009 | P1 | Ready | [NEG] Review & Send without a From Account is blocked | Message "Please select an account."; no review dialog; URL stays `/bank/send-money`. | AC5 |
| SB-9-SEND-010 | P1 | Ready | [NEG] Review & Send without a payee is blocked | With Everyday Checking and amount 10: message "Please select a payee."; no review dialog. | AC6 |
| SB-9-SEND-011 | P2 | Ready | [EDGE] Sending the full available balance succeeds and empties the account | Everyday Checking, Priya Mehta, amount 4250: review shows "$4,250.00"; after Confirm & Send, "Money Sent Successfully"; Everyday Checking balance 0 (not overdrawn); High-Yield Savings unchanged at 12800; transaction count +1. Open question 3. | AC7 |
| SB-9-SEND-012 | P2 | Ready | [NEG] Review & Send without an amount is blocked | With account and payee set and amount empty: message "Please enter a valid amount."; no review dialog. | Mapping, not covered by ticket |
| SB-9-SEND-013 | P2 | Ready | [NEG] Amount of zero is rejected | Amount 0: message "Please enter a valid amount."; no review dialog. Open question 7. | Mapping, not covered by ticket |
| SB-9-SEND-014 | P3 | Ready | [NEG] Negative amount is rejected | Amount -5: message "Please enter a valid amount."; no review dialog. | Mapping, not covered by ticket |
| SB-9-SEND-015 | P2 | Ready | [EDGE] Amount one cent above the balance is blocked at confirm | Amount 4250.01 from Everyday Checking opens the review ("$4,250.01"); Confirm & Send shows "Insufficient funds. Available balance: $4,250.00."; the dialog stays open; URL stays `/bank/send-money`; balance stays 4250. Open question 6. | Mapping, not covered by ticket |
| SB-9-SEND-016 | P3 | Ready | [POS] Cancel in the review dialog returns to the form without sending | Dialog closes; URL stays `/bank/send-money`; balance unchanged. | AC4, mapping |
| SB-9-SEND-017 | P3 | Ready | [POS] Cancel on the form returns to the dashboard | URL `/bank/dashboard`; no send. Open question 9. | AC1, mapping |
| SB-9-SEND-018 | P3 | Ready | [EDGE] Empty form shows only the first missing-field message | Review & Send on the empty form shows only "Please select an account." (not the payee or amount message). | AC5, mapping |
| SB-9-SEND-019 | P3 | Defect candidate | [EDGE] Very long note is accepted and shown in full on review and confirmation | A 500-character note is accepted and shown in full on the review and the confirmation page, wrapped inside its container, with Confirm & Send visible. Observed: a 500-character note with spaces wraps correctly; a 500-character note without spaces does not wrap: the review content grows to 5390 px and Confirm & Send moves to x=5895 in a 1680 px viewport, out of reach; on the confirmation page the note is 5294 px wide. Open question 10. | Mapping, not covered by ticket |
| SB-9-SEND-020 | P3 | Defect candidate | [EDGE] Amount with more than two decimal places is handled consistently | Amount 10.005 is either rejected or rounded to $10.01 consistently. Observed: review and confirmation show "$10.01", but the stored amount is 10.005, the transaction amount is -10.005 and Everyday Checking becomes 4239.995. Open question 7. | Mapping, not covered by ticket |
| SB-9-SEND-021 | P2 | Ready | [POS] Send from High-Yield Savings debits the savings account | High-Yield Savings, Amit Verma, amount 100: review shows From "High-Yield Savings", To "Amit Verma", Amount "$100.00"; confirmation `/bank/send-money/confirmation` shows From "High-Yield Savings", Amount "$100.00"; savings balance 12800 -> 12700; Everyday Checking unchanged at 4250; new debit transaction "Send Money — Amit Verma", amount -100, on the savings account. | AC2 |
| SB-9-SEND-022 | P3 | Ready | [POS] Add opens the Add New Payee dialog | "Add" opens "Add New Payee" with fields Payee Name, Bank Name, Routing Number (9 digits), Account Number, and buttons Cancel and Add Payee. Not submitted. Open question 8. | AC1 (+ Add) |

## Security

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-9-SEND-023 | P2 | Ready | [SEC] Markup in the note is shown as plain text | Note `<b>Lunch</b> <img src=x>` appears as the literal text "<b>Lunch</b> <img src=x>" on the review and the confirmation page; no `b` or `img` element is rendered from it; no console error. | AC4 (note), input handling |
| SB-9-SEND-024 | P2 | Ready | [SEC] Send Money requires a signed-in session | Opening `/bank/send-money` with no session lands on `/bank/login`; the Send Money form is not shown. | Session handling |
| SB-9-SEND-025 | P3 | Ready | [SEC] Selected payee's account number is masked | After choosing Rahul Sharma, the account number appears only as "****6789"; the full account number is not shown on the form, review or confirmation. | AC3, mapping |

## Open questions for the product owner

| # | Affects | Question |
|---|---|---|
| 1 | SB-9-SEND-003 | After a From Account is selected, the field shows "acc-checking-1" instead of "Everyday Checking". Should the account name (and balance) show? Treated as a defect candidate. |
| 2 | SB-9-SEND-005 | After a payee is selected, the field shows "payee-001". Should it show the payee name? Treated as a defect candidate. |
| 3 | SB-9-SEND-011 | The app sends the full balance successfully (balance $0.00). Confirm success is the intended rule for AC7. |
| 4 | SB-9-SEND-007 | Is the confirmation page ("Money Sent Successfully", reference `SND-YYYYMMDD-NNNN`) part of the expected result? |
| 5 | SB-9-SEND-007 | The transaction is recorded with category "Transfer". Is that intended for an external payment? |
| 6 | SB-9-SEND-015 | An over-balance amount reaches the review and is blocked only at Confirm & Send. Should it be blocked before the review? |
| 7 | SB-9-SEND-013, SB-9-SEND-020 | Are there minimum, maximum or decimal-place rules for the amount? |
| 8 | SB-9-SEND-022 | Is adding a payee (+ Add) in scope for SB-9? |
| 9 | SB-9-SEND-017 | Is the dashboard the intended destination of Cancel? |
| 10 | SB-9-SEND-019 | Is a length limit required for the note? |

## Scenario coverage check

| Source item | Scenarios |
|---|---|
| AC1 form layout | SB-9-SEND-001, SB-9-SEND-017, SB-9-SEND-022 |
| AC2 From Account | SB-9-SEND-002, SB-9-SEND-003, SB-9-SEND-021 |
| AC3 Payee | SB-9-SEND-004, SB-9-SEND-005, SB-9-SEND-025 |
| AC4 review before confirm | SB-9-SEND-006, SB-9-SEND-007, SB-9-SEND-008, SB-9-SEND-016, SB-9-SEND-023 |
| AC5 no account | SB-9-SEND-009, SB-9-SEND-018 |
| AC6 no payee | SB-9-SEND-010 |
| AC7 full balance | SB-9-SEND-011 |
| Amount validation (not in ticket) | SB-9-SEND-012, SB-9-SEND-013, SB-9-SEND-014, SB-9-SEND-015, SB-9-SEND-020 |
| Note handling (not in ticket) | SB-9-SEND-019, SB-9-SEND-023 |
| Session | SB-9-SEND-024 |

- Each module check: [POS], [NEG] and [SEC] present. IDs unique. No destructive scenarios (all sends change only the test's own browser state).
