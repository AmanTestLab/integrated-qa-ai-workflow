# Jira SB-9 - App Mapping

- Context: doc/jira-sb-9-context.md
- Generated: 2026-12-03 22:38
- Tooling: Playwright CLI (session started by `scripts/qa_browser.py` from the saved standard-user session)
- Result: as required 5, differently 2, not present 0, not observable 0

## Criteria

| AC | Criterion (as written) | Page / route | Status |
|---|---|---|---|
| AC1 | User sees Send Money / Pay someone externally and the form: From Account, Payee (+ Add), Amount (`$`, `0.00`), Note (optional), Review & Send, Cancel. | `send-money` | Behaves as required |
| AC2 | User can select a From Account (e.g. Everyday Checking, High-Yield Savings with balances). | `send-money` | Behaves differently |
| AC3 | User can select a Payee from the saved list (name and bank). | `send-money` | Behaves differently |
| AC4 | With valid account, payee, and amount (and optional note), Review & Send opens a review showing those details before final confirm. | `send-money` (dialog) | Behaves as required |
| AC5 | Review & Send with no From Account shows Please select an account. and does not proceed. | `send-money` | Behaves as required |
| AC6 | With account and amount but no Payee, validation blocks the send (exact message to confirm in the app). | `send-money` | Behaves as required |
| AC7 | Amount equal to full available balance: either consistent success (balance and transactions updated) or a clear block message. | `send-money` -> `send-money/confirmation` | Behaves as required |

## Details

### AC1 Page and form
- Criterion: "User sees Send Money / Pay someone externally and the form: From Account, Payee (+ Add), Amount (`$`, `0.00`), Note (optional), Review & Send, Cancel."
- Page: `send-money` (sidebar `getByTestId('sidebar-link-send-money')`, dashboard `getByTestId('quick-action-send-money')`)
- Controls:
  - Page root | `getByTestId('send-money-page')`; heading | `getByTestId('send-money-page-title')` (h1 "Send Money"); subtitle paragraph "Pay someone externally" (no test ID)
  - Form | `getByTestId('send-money-form')`
  - From Account | `getByTestId('send-from-account-select')` (combobox "From Account", placeholder text "Select account")
  - Payee | `getByTestId('payee-select')` (combobox "Payee", placeholder text "Select a payee")
  - Add payee | `getByTestId('add-payee-btn')` (button "Add", shown as "+ Add")
  - Amount | `getByTestId('send-amount-input')` (spinbutton "Amount", `$` prefix, placeholder `0.00`)
  - Note | `getByTestId('send-note-input')` (label "Note (optional)", placeholder "e.g. Dinner last night")
  - Review & Send | `getByTestId('review-send-btn')` (submit, enabled on load)
  - Cancel | `getByTestId('cancel-send-btn')` (link, `href="/bank/dashboard"`)
- Steps done: opened `send-money`, snapshot of the page root, read test IDs.
- Observed: all controls above present with the stated labels and placeholders.
- Network: `GET /api/auth/get-session 200` only (page load)
- Console: none
- Status: Behaves as required, because every named element is present with the named text.

### AC2 From Account selection
- Criterion: "User can select a From Account (e.g. Everyday Checking, High-Yield Savings with balances)."
- Page: `send-money`
- Controls: trigger | `getByTestId('send-from-account-select')`; options | `getByTestId('send-from-option')` (role option)
- Steps done: opened the dropdown, read options, selected Everyday Checking.
- Observed:
  - Options: "Everyday Checking — $4,250.00", "High-Yield Savings — $12,800.00" (matches seed balances 4250 and 12800).
  - After selection the trigger shows "acc-checking-1" (the internal account ID), not the account name or balance.
  - The review dialog and confirmation page show the name "Everyday Checking" correctly.
- Network: client-side only
- Console: none
- Status: Behaves differently, because selection works but the selected value is displayed as the raw ID "acc-checking-1" instead of the account name.

### AC3 Payee selection
- Criterion: "User can select a Payee from the saved list (name and bank)."
- Page: `send-money`
- Controls: trigger | `getByTestId('payee-select')`; options | `getByTestId('payee-select-option')` (role option)
- Steps done: opened the dropdown, read options, selected Rahul Sharma.
- Observed:
  - Options: "Rahul Sharma — Chase Bank", "Priya Mehta — Bank of America", "Amit Verma — Wells Fargo" (the three seeded payees).
  - After selection the trigger shows "payee-001" (internal payee ID); a helper line below shows "Chase Bank · ****6789".
- Network: client-side only
- Console: none
- Status: Behaves differently, because the selected payee is displayed as the raw ID "payee-001" instead of the payee name.

### AC4 Review before confirm
- Criterion: "With valid account, payee, and amount (and optional note), Review & Send opens a review showing those details before final confirm."
- Page: `send-money`, dialog
- Controls: dialog | `getByTestId('send-money-confirm-dialog')` (role dialog, title "Confirm Send Money"); summary | `getByTestId('send-confirm-summary')`; confirm | `getByTestId('confirm-send-btn')` ("Confirm & Send"); cancel | `getByTestId('cancel-confirm-send-btn')` ("Cancel"); "Close" button
- Steps done: Everyday Checking, Priya Mehta, 10, note "QA note", Review & Send.
- Observed: summary "From Everyday Checking / To Priya Mehta / Amount $10.00 / Note QA note". Without a note the Note row is absent. Nothing is sent until Confirm & Send; Cancel closes the dialog and keeps the form values.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the dialog shows all entered details and requires a separate confirm.

### AC5 No From Account
- Criterion: "Review & Send with no From Account shows Please select an account. and does not proceed."
- Page: `send-money`
- Controls: error | `getByTestId('send-money-error')` (role alert, inline above the form)
- Steps done: Review & Send on an empty form.
- Observed: "Please select an account."; URL stays `send-money`; no dialog. The account check runs first (payee and amount were also empty).
- Network: client-side only
- Console: none
- Status: Behaves as required.

### AC6 No Payee
- Criterion: "With account and amount but no Payee, validation blocks the send (exact message to confirm in the app)."
- Page: `send-money`
- Controls: `getByTestId('send-money-error')`
- Steps done: Everyday Checking, amount 10, no payee, Review & Send.
- Observed: "Please select a payee."; no dialog; URL unchanged.
- Network: client-side only
- Console: none
- Status: Behaves as required (message confirmed: "Please select a payee.").

### AC7 Full available balance
- Criterion: "Amount equal to full available balance: either consistent success (balance and transactions updated) or a clear block message."
- Page: `send-money` -> `send-money/confirmation`
- Controls: confirmation page | `getByTestId('send-money-confirmation-page')`; `send-success-heading`, `send-ref-id`, `send-confirmation-summary`, `confirm-from-account`, `confirm-to-payee`, `confirm-amount`, `confirm-date`, `confirm-note`, `back-to-dashboard-btn`, `send-again-btn`
- Steps done: Everyday Checking ($4,250.00), Rahul Sharma, 4250, note "QA full balance", Review & Send, Confirm & Send.
- Observed:
  - URL `send-money/confirmation`; heading "Money Sent Successfully", "Your payment has been processed.", reference "SND-20261203-9640" (format `SND-YYYYMMDD-NNNN`), From "Everyday Checking", To "Rahul Sharma", Amount "$4,250.00", Date "Dec 3, 2026", Note "QA full balance".
  - State: Everyday Checking balance 4250 -> 0; High-Yield Savings unchanged 12800; transactions 18 -> 19, new first item `{description: "Send Money — Rahul Sharma (QA full balance)", category: "Transfer", amount: -4250, type: "debit", accountId: "acc-checking-1"}`; `lastSendResult` holds the ref, account, payee, amount and note.
  - No new notification was added.
- Network: client-side only
- Console: none
- Status: Behaves as required (success path: balance and transactions updated consistently).

## Related behavior observed (no criterion)

- Amount validation: empty, `0` and `-5` show "Please enter a valid amount." and do not open the review.
- Amount above balance: `99999` from Everyday Checking ($4,250.00) opens the review dialog (no check at Review & Send). The check runs on Confirm & Send: with a $0.00 balance, sending $10.00 showed "Insufficient funds. Available balance: $0.00." in `send-money-error`, the dialog stayed open and no balance changed.
- Validation order: account, then payee, then amount.
- "+ Add" opens dialog `getByTestId('add-payee-dialog')` "Add New Payee" with Payee Name, Bank Name, Routing Number (9 digits), Account Number (`add-payee-name-input`, `add-payee-bank-input`, `add-payee-routing-input`, `add-payee-account-input`), "Cancel" (`cancel-add-payee-btn`) and "Add Payee" (`save-add-payee-btn`). Not submitted in this run.
- Cancel on the form navigates to `dashboard`.

## Questions for the product owner

| # | AC | Question |
|---|---|---|
| 1 | AC2 | After selecting a From Account the field shows "acc-checking-1". Should it show the account name (and balance), as the options do? |
| 2 | AC3 | After selecting a payee the field shows "payee-001". Should it show the payee name? |
| 3 | AC7 | The app allows sending the full balance (balance becomes $0.00). Is that the intended outcome, so the test asserts success? |
| 4 | - | An amount above the balance passes Review & Send and is only blocked on Confirm & Send with "Insufficient funds. Available balance: $X.XX." Should it be blocked at Review & Send instead? |
| 5 | - | Is "+ Add" (Add New Payee) in scope for SB-9? If so, what are its validation rules and messages? |
| 6 | - | Should a successful send add a notification, as transfers do? None is added today. |
| 7 | - | Are there limits (minimum, maximum, decimals) for Amount, or a length limit for Note? |
| 8 | - | Should other roles (frozen_user, overdraft_user) be covered, and what should they see? |

## Not covered by the ticket

- Amount validation messages ("Please enter a valid amount.") and the insufficient-funds message on confirm.
- Cancel on the form (goes to `dashboard`) and Cancel / Close on the review dialog.
- The confirmation page (`send-money/confirmation`): reference number, summary, "Back to Dashboard" and "Send Again".
- The new transaction in Transactions and the balance on Accounts and Dashboard after a send.
- Add New Payee dialog and its validation.
- Roles other than standard_user (frozen, overdraft, slow, error users exist in the seed data).
