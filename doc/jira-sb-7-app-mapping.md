# Jira SB-7 - App Mapping

- Context: doc/jira-sb-7-context.md
- Generated: 2026-12-02 13:40 UTC
- Tooling: playwright-test MCP server (seed: seed/seed.spec.ts, project seed), standard_user session
- Result: as required 7, differently 0, not present 0, not observable 0

## Criteria
| AC | Criterion (as written) | Page / route | Status |
|---|---|---|---|
| AC1 | User should be able to select a source account from the From Account dropdown. | /bank/bill-pay | Behaves as required |
| AC2 | User should be able to search and select a biller from the Biller field. | /bank/bill-pay | Behaves as required |
| AC3 | User should be able to enter the payment amount. | /bank/bill-pay | Behaves as required |
| AC4 | User should be able to select a payment date. | /bank/bill-pay | Behaves as required |
| AC5 | User should be able to enter an optional memo. | /bank/bill-pay | Behaves as required |
| AC6 | User should be able to click Review Payment to proceed with payment review. | /bank/bill-pay | Behaves as required |
| AC7 | If a future payment date is selected, the payment should be queued for the scheduled date. | /bank/bill-pay, /bank/bill-pay/confirmation | Behaves as required |

## Details

### AC1 From Account dropdown
- Criterion: "User should be able to select a source account from the From Account dropdown."
- Page: /bank/bill-pay (heading "Pay a Bill")
- Controls: From Account | `getByTestId('bill-pay-from-select')`; options | `getByTestId('bill-pay-from-option')`
- Steps done: opened the dropdown, chose "Everyday Checking".
- Observed: options "Everyday Checking — $4,250.00" and "High-Yield Savings — $12,800.00". After selection the button text reads "acc-checking-1" (the account id, not the name). The review dialog and confirmation page show "Everyday Checking".
- Network: client-side only
- Console: none
- Status: Behaves as required, because an account can be chosen and carries through. The raw id on the button is raised as a question.

### AC2 Biller search and select
- Criterion: "User should be able to search and select a biller from the Biller field."
- Page: /bank/bill-pay
- Controls: search | `getByTestId('biller-search-input')`; options | `getByTestId('biller-option')`; selected summary | `getByTestId('biller-selected-summary')`; Add button | `getByTestId('add-biller-btn')`
- Steps done: clicked the field (all billers listed), typed "elec", chose the match.
- Observed: 10 billers on focus (City Electric Co. / Ref: ACC-0042, Metro Water Utility / ACC-7731, FastNet Internet / ACC-2219, Pacific Gas & Power / ACC-3345, Skyline Cable TV / ACC-5567, Verizon Wireless / ACC-8890, SafeGuard Insurance / ACC-1123, GreenWaste Disposal / ACC-4456, StreamMax / ACC-9901, AT&T Landline / ACC-1145). Typing "elec" left one option, "City Electric Co. / Ref: ACC-0042". After selection the input is empty and the summary shows "City Electric Co. — Ref: ACC-0042".
- Network: client-side only
- Console: none
- Status: Behaves as required, because search narrows the list and selection is shown. The no-match state was not exercised.

### AC3 Payment amount
- Criterion: "User should be able to enter the payment amount."
- Page: /bank/bill-pay
- Controls: Amount | `getByTestId('bill-amount-input')` (input type number)
- Steps done: entered 25.50.
- Observed: value "25.50"; shown as "$25.50" in the review dialog and confirmation.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the amount is accepted and carried through.

### AC4 Payment date
- Criterion: "User should be able to select a payment date."
- Page: /bank/bill-pay
- Controls: Payment Date | `getByTestId('bill-payment-date-input')` (input type date)
- Steps done: read the default, entered 2026-12-10.
- Observed: default value is today (2026-12-02). Helper text: "Scheduling a future date will queue the payment." The review dialog shows "2026-12-10"; the confirmation shows "Dec 10, 2026".
- Network: client-side only
- Console: none
- Status: Behaves as required, because a date can be set and carries through.

### AC5 Optional memo
- Criterion: "User should be able to enter an optional memo."
- Page: /bank/bill-pay
- Controls: Memo (optional) | `getByTestId('bill-memo-input')`
- Steps done: entered "December power bill".
- Observed: the review dialog does not show the memo. The confirmation shows "Memo: December power bill" (`confirm-memo`).
- Network: client-side only
- Console: none
- Status: Behaves as required, because the memo is accepted and kept. Submitting without a memo was not exercised.

### AC6 Review Payment
- Criterion: "User should be able to click Review Payment to proceed with payment review."
- Page: /bank/bill-pay
- Controls: Review Payment | `getByTestId('review-bill-btn')`; summary | `getByTestId('bill-confirm-summary')`; Confirm | `getByTestId('confirm-bill-btn')`; Cancel | `getByTestId('cancel-confirm-bill-btn')`
- Steps done: clicked Review Payment with every field filled.
- Observed: a dialog "Confirm Bill Payment" lists From "Everyday Checking", Biller "City Electric Co.", Reference "ACC-0042", Amount "$25.50", Payment Date "2026-12-10", with Cancel, Confirm Payment and Close. The URL stays /bank/bill-pay. Empty-field submits were not exercised.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the review step opens with the entered values.

### AC7 Future date is queued
- Criterion: "If a future payment date is selected, the payment should be queued for the scheduled date."
- Page: /bank/bill-pay/confirmation
- Controls: heading | `getByTestId('bill-pay-success-heading')`; reference | `getByTestId('bill-pay-ref-id')`; date | `getByTestId('confirm-payment-date')`; Pay Another Bill | `getByTestId('pay-another-bill-btn')`; Back to Dashboard | `getByTestId('back-to-dashboard-btn')`
- Steps done: confirmed the payment dated 2026-12-10.
- Observed: URL /bank/bill-pay/confirmation; heading "Payment Scheduled"; "Your bill payment has been submitted."; reference "BILL-20261202-9801"; date "Dec 10, 2026". Everyday Checking stayed at 4250 and no transaction was added (18 before and after). The state key `lastBillPayResult` holds the payment (amount 25.5, paymentDate 2026-12-10).
- Network: client-side only
- Console: none
- Status: Behaves as required, because a future date gives "Payment Scheduled" and no debit. Execution on the date cannot be observed in one session.

## Questions for the product owner
| # | AC | Question |
|---|---|---|
| 1 | AC1 | After choosing an account the button shows the id "acc-checking-1". Should it show "Everyday Checking"? |
| 2 | AC6 | Should the review dialog show the memo? Today only the confirmation page does. |
| 3 | AC3 | What are the amount rules: zero, negative, more than the balance, more than two decimals, a maximum? No messages are named. |
| 4 | AC4 | Is a past payment date allowed? What message appears? |
| 5 | AC6 | Which fields are required, and what message shows when Review Payment is clicked with a required field empty? |
| 6 | AC7 | Where does a user see a queued payment after leaving the confirmation page, and when is the balance debited? |
| 7 | AC2 | What does the Biller field show when the search matches nothing? What does the Add button do? |
| 8 | AC7 | Does a payment dated today show "Payment Scheduled" or a different heading? |

## Not covered by the ticket
- Cancel on the form (`cancel-bill-btn`) and Cancel or Close on the review dialog.
- "Pay Another Bill" and "Back to Dashboard" on the confirmation page.
- A same-day payment (default date), which debits the balance and is covered by the SB-5 work.
- The locked_user role.
- Payment from High-Yield Savings, and an amount larger than the account balance.
- Opening /bank/bill-pay/confirmation directly with no payment made.
