# Jira SB-9 - App Mapping

- Context: doc/jira-sb-9-context.md
- Generated: 2026-12-03 20:25 IST
- Tooling: Playwright CLI (session started by `scripts/qa_browser.py` from the saved standard-user session)
- Result: as required 5, differently 2, not present 0, not observable 0

## Criteria

| AC | Criterion (as written) | Page / route | Status |
|---|---|---|---|
| AC1 | User sees Send Money / Pay someone externally and the form: From Account, Payee (+ Add), Amount (`$`, `0.00`), Note (optional), Review & Send, Cancel. | `send-money` | Behaves as required |
| AC2 | User can select a From Account (e.g. Everyday Checking, High-Yield Savings with balances). | `send-money` | Behaves differently |
| AC3 | User can select a Payee from the saved list (name and bank). | `send-money` | Behaves differently |
| AC4 | With valid account, payee, and amount (and optional note), Review & Send opens a review showing those details before final confirm. | `send-money` (dialog) -> `send-money/confirmation` | Behaves as required |
| AC5 | Review & Send with no From Account shows Please select an account. and does not proceed. | `send-money` | Behaves as required |
| AC6 | With account and amount but no Payee, validation blocks the send (exact message to confirm in the app). | `send-money` | Behaves as required |
| AC7 | Amount equal to full available balance: either consistent success (balance and transactions updated) or a clear block message. | `send-money` -> `send-money/confirmation` | Behaves as required |

## Details

### AC1 Page and form layout
- Criterion: "User sees Send Money / Pay someone externally and the form: From Account, Payee (+ Add), Amount (`$`, `0.00`), Note (optional), Review & Send, Cancel."
- Page: `/bank/send-money`, reached from sidebar `getByTestId('sidebar-link-send-money')` and dashboard quick action `getByTestId('quick-action-send-money')`
- Controls:
  - Page root | `getByTestId('send-money-page')`
  - Heading "Send Money" | `getByTestId('send-money-page-title')` (h1)
  - Form | `getByTestId('send-money-form')`
  - From Account | `getByTestId('send-from-account-select')` (combobox, placeholder "Select account")
  - Payee | `getByTestId('payee-select')` (combobox, placeholder "Select a payee")
  - + Add | `getByTestId('add-payee-btn')` (text "Add" with a plus icon)
  - Amount | `getByTestId('send-amount-input')` (`type=number`, placeholder "0.00", "$" prefix)
  - Note | `getByTestId('send-note-input')` (placeholder "e.g. Dinner last night", no `maxlength`)
  - Review & Send | `getByTestId('review-send-btn')`
  - Cancel | `getByTestId('cancel-send-btn')` (link, `href=/bank/dashboard`)
- Steps done: opened the page from the sidebar; read the main content text and test IDs.
- Observed: "Send Money", "Pay someone externally", "From Account", "Select account", "Payee", "Add", "Select a payee", "Amount", "$", "Note (optional)", "Review & Send", "Cancel"; amount placeholder "0.00".
- Network: GET /api/auth/get-session 200 only (client-side page)
- Console: none
- Status: Behaves as required, because every named element is present with the named text.

### AC2 Select From Account
- Criterion: "User can select a From Account (e.g. Everyday Checking, High-Yield Savings with balances)."
- Page: `/bank/send-money`
- Controls: From Account | `getByTestId('send-from-account-select')`; options | `getByTestId('send-from-option')` / `getByRole('option', { name: /Everyday Checking/ })`
- Steps done: opened the list, read options, selected Everyday Checking.
- Observed: options "Everyday Checking — $4,250.00" and "High-Yield Savings — $12,800.00". After selection the closed combobox shows "acc-checking-1" (the internal account ID), not the account name (screenshot checked). The review dialog and confirmation page show "Everyday Checking".
- Network: client-side only
- Console: none
- Status: Behaves differently, because selection works and options show names with balances, but the selected value is displayed as the internal ID "acc-checking-1" instead of "Everyday Checking".

### AC3 Select Payee
- Criterion: "User can select a Payee from the saved list (name and bank)."
- Page: `/bank/send-money`
- Controls: Payee | `getByTestId('payee-select')`; options | `getByTestId('payee-select-option')` / `getByRole('option', { name: /Rahul Sharma/ })`
- Steps done: opened the list, read options, selected Rahul Sharma.
- Observed: options "Rahul Sharma — Chase Bank", "Priya Mehta — Bank of America", "Amit Verma — Wells Fargo". After selection the closed combobox shows "payee-001" (internal payee ID), with "Chase Bank · ****6789" shown under it. The review dialog shows "Rahul Sharma".
- Network: client-side only
- Console: none
- Status: Behaves differently, because the saved list shows name and bank as required, but the selected payee is displayed as "payee-001" instead of the name.

### AC4 Review before confirm
- Criterion: "With valid account, payee, and amount (and optional note), Review & Send opens a review showing those details before final confirm."
- Page: `/bank/send-money`, dialog; after confirm `/bank/send-money/confirmation`
- Controls:
  - Dialog | `getByRole('dialog')` (title "Confirm Send Money"), summary | `getByTestId('send-confirm-summary')`
  - Cancel | `getByTestId('cancel-confirm-send-btn')`; Confirm & Send | `getByTestId('confirm-send-btn')`
  - Confirmation page | `getByTestId('send-money-confirmation-page')`, `send-success-heading`, `send-ref-id`, `send-confirmation-summary`, `confirm-from-account`, `confirm-to-payee`, `confirm-amount`, `confirm-date`, `confirm-note`, `back-to-dashboard-btn`, `send-again-btn`
- Steps done: Everyday Checking, Rahul Sharma, amount 10, note "Dinner", Review & Send; read dialog; Confirm & Send; read confirmation page and client state. Repeated without a note (AC7 run).
- Observed:
  - Dialog: "Confirm Send Money / From Everyday Checking / To Rahul Sharma / Amount $10.00 / Note Dinner / Cancel / Confirm & Send / Close". URL stays `send-money`. With no note, the Note row is not shown.
  - Cancel in the dialog closes it and stays on `send-money`.
  - After Confirm & Send: URL `send-money/confirmation`, "Money Sent Successfully", "Your payment has been processed.", "Reference Number" "SND-20261203-5693" (format `SND-YYYYMMDD-NNNN`), "From Everyday Checking", "To Rahul Sharma", "Amount $10.00", "Date Dec 3, 2026", "Note Dinner", "Back to Dashboard", "Send Again".
  - State (`bank-app-v4`): Everyday Checking balance 4250 -> 4240; new transaction first in `transactions.standard_user`: description "Send Money — Rahul Sharma (Dinner)", category "Transfer", amount -10, type "debit", date 2026-12-03; `lastSendResult` holds ref, account, payee, amount, note, date.
- Network: client-side only (GET /api/auth/get-session 200)
- Console: none
- Status: Behaves as required, because the review shows the chosen account, payee, amount and note before a separate Confirm & Send.

### AC5 No From Account
- Criterion: "Review & Send with no From Account shows Please select an account. and does not proceed."
- Page: `/bank/send-money`
- Controls: Review & Send | `getByTestId('review-send-btn')`; error | `getByTestId('send-money-error')` (role alert, shown above the form, outside `send-money-form`)
- Steps done: clicked Review & Send on the empty form.
- Observed: "Please select an account."; no dialog; URL stays `send-money`.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the exact message appears and the flow does not proceed.

### AC6 No Payee
- Criterion: "With account and amount but no Payee, validation blocks the send (exact message to confirm in the app)."
- Page: `/bank/send-money`
- Controls: as AC5
- Steps done: Everyday Checking, amount 10, no payee, Review & Send.
- Observed: "Please select a payee." in `send-money-error`; no dialog.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the send is blocked; the message the ticket left open is "Please select a payee.".

### AC7 Full available balance
- Criterion: "Amount equal to full available balance: either consistent success (balance and transactions updated) or a clear block message."
- Page: `/bank/send-money` -> `/bank/send-money/confirmation`
- Controls: as AC4
- Steps done: fresh seed session; Everyday Checking ($4,250.00), Priya Mehta, amount 4250, Review & Send, Confirm & Send.
- Observed: review "Amount $4,250.00"; confirmation "Money Sent Successfully", "$4,250.00"; state: Everyday Checking balance 4250 -> 0, `isOverdrawn` false; High-Yield Savings 12800 unchanged; transactions 18 -> 19.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the full-balance send succeeds and both balance and transactions are updated (the success branch of the criterion).

## Questions for the product owner

| # | AC | Question |
|---|---|---|
| 1 | AC2 | After a From Account is selected, the field shows "acc-checking-1" instead of "Everyday Checking". Is the account name (and balance) required in the closed field? We plan to treat the ID as a defect. |
| 2 | AC3 | After a payee is selected, the field shows "payee-001" (with "Chase Bank · ****6789" below). Should it show the payee name? Same defect question as #1. |
| 3 | AC7 | The app takes the success branch (balance goes to $0.00). Confirm that success is the intended rule, so the test asserts success rather than a block. |
| 4 | AC4 | Is the confirmation page (`send-money/confirmation`, "Money Sent Successfully", reference `SND-YYYYMMDD-NNNN`) part of this story's expected result? |
| 5 | AC4 | The transaction is recorded with category "Transfer" and description "Send Money — <payee> (<note>)". Is "Transfer" the intended category for an external payment? |
| 6 | - | An amount above the balance ($4,250.01) passes Review & Send and opens the review; the block "Insufficient funds. Available balance: $4,250.00." appears only after Confirm & Send, inside the open dialog. Should it be blocked before the review instead? |
| 7 | - | Amount 0 and -5 show "Please enter a valid amount.". Are there minimum, maximum or decimal-place rules? |
| 8 | AC1 | "+ Add" opens an "Add New Payee" dialog (Payee Name, Bank Name, Routing Number (9 digits), Account Number). Is adding a payee in scope for SB-9? |
| 9 | AC1 | Cancel goes to the dashboard. Is that the intended destination? |
| 10 | AC1 | Note has no length limit. Is one required? |

## Not covered by the ticket

- Amount validation: empty, 0 and negative show "Please enter a valid amount." (empty observed with account and payee set). Over-balance is blocked at confirm with "Insufficient funds. Available balance: $4,250.00." and the dialog stays open; balance unchanged.
- Validation order: with everything empty, only "Please select an account." is shown (one message at a time, in field order: account, payee, amount).
- Review dialog Cancel and Close; Esc closes it.
- Confirmation page actions "Back to Dashboard" and "Send Again".
- Add New Payee dialog and its validation (test IDs `add-payee-form`, `add-payee-name-input`, `add-payee-bank-input`, `add-payee-routing-input`, `add-payee-account-input`, `cancel-add-payee-btn`, `save-add-payee-btn`); not submitted in this run.
- Sending from High-Yield Savings.
- Other seeded users (`frozen_user`, `overdraft_user`, `slow_user`, `error_user`) have accounts in state and may behave differently here; only `standard_user` was used.
- Dashboard and Transactions pages after a send (only client state was read).
