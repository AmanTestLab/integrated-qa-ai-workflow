# Jira SB-9 - App Mapping

- Context: doc/jira-sb-9-context.md
- Generated: 2026-12-08 18:33 IST
- Tooling: Playwright CLI (`npx playwright cli -s=qa`) from the saved seed session (`.auth/standard.json`), viewport 1680x906. The session loaded; no fallback was needed.
- Result: as required 7, differently 0, not present 0, not observable 0

## Criteria

| AC | Criterion (as written) | Page / route | Status |
|---|---|---|---|
| AC1 | User sees Send Money / Pay someone externally and the form: From Account, Payee (+ Add), Amount (`$`, `0.00`), Note (optional), Review & Send, Cancel. | `/bank/send-money` | Behaves as required |
| AC2 | User can select a From Account (e.g. Everyday Checking, High-Yield Savings with balances). | `/bank/send-money` | Behaves as required |
| AC3 | User can select a Payee from the saved list (name and bank). | `/bank/send-money` | Behaves as required |
| AC4 | With valid account, payee, and amount (and optional note), Review & Send opens a review showing those details before final confirm. | `/bank/send-money` (confirm dialog) | Behaves as required |
| AC5 | Review & Send with no From Account shows Please select an account. and does not proceed. | `/bank/send-money` | Behaves as required |
| AC6 | With account and amount but no Payee, validation blocks the send (exact message to confirm in the app). | `/bank/send-money` | Behaves as required |
| AC7 | Amount equal to full available balance: either consistent success (balance and transactions updated) or a clear block message. | `/bank/send-money` -> `/bank/send-money/confirmation` | Behaves as required |

## Details

### AC1 Page and form
- Criterion: "User sees Send Money / Pay someone externally and the form: From Account, Payee (+ Add), Amount (`$`, `0.00`), Note (optional), Review & Send, Cancel."
- Page: `/bank/send-money`, reached from the sidebar (`sidebar-link-send-money`) and from the dashboard quick action "Send Money / Pay someone externally".
- Controls:
  - Page container | `getByTestId('send-money-page')`
  - Heading "Send Money" (h1) | `getByTestId('send-money-page-title')`
  - Subheading "Pay someone externally" | `getByTestId('send-money-page').getByText('Pay someone externally')`
  - Form | `getByTestId('send-money-form')`
  - From Account combobox, placeholder "Select account" | `getByTestId('send-from-account-select')` (role combobox, name "From Account")
  - Payee combobox, placeholder "Select a payee" | `getByTestId('payee-select')` (role combobox, name "Payee")
  - Add payee button, accessible name "Add" (shown as "+ Add" with an icon) | `getByTestId('add-payee-btn')`
  - Amount, `type=number`, `min=0.01`, `step=0.01`, placeholder "0.00", "$" prefix | `getByTestId('send-amount-input')` (role spinbutton, name "Amount")
  - Note (optional), `type=text`, placeholder "e.g. Dinner last night", no `maxlength` | `getByTestId('send-note-input')`
  - Review & Send button | `getByTestId('review-send-btn')`
  - Cancel link (`href=/bank/dashboard`) | `getByTestId('cancel-send-btn')`
- Steps done: loaded the seed session, opened `/bank/send-money`, snapshot of the page region, read the input attributes.
- Observed: labels "From Account", "Payee", "Amount", "Note (optional)"; buttons "Review & Send", "Cancel"; amount prefix "$" and placeholder "0.00".
- Network: `GET /api/auth/get-session 200` on load only; the rest is client-side.
- Console: none
- Status: Behaves as required, because every element the criterion lists is present with the stated text.

### AC2 Select a From Account
- Criterion: "User can select a From Account (e.g. Everyday Checking, High-Yield Savings with balances)."
- Page: `/bank/send-money`
- Controls: From Account trigger | `getByTestId('send-from-account-select')`; options | `getByTestId('send-from-option')` (role option)
- Steps done: opened the list, read the options, selected the first and then the second option.
- Observed:
  - Options: "Everyday Checking — $4,250.00", "High-Yield Savings — $12,800.00".
  - After selection, the trigger shows the raw account ID, not the name: "acc-checking-1" (and "acc-savings-1" for the second). The review dialog and the confirmation page do show the name ("Everyday Checking").
- Network: client-side only
- Console: none
- Status: Behaves as required, because both accounts can be selected and the options show name and balance.
- Separate finding: after selection the field shows the raw ID "acc-checking-1" instead of the account name. The criterion does not cover the displayed value; see question 1.

### AC3 Select a Payee
- Criterion: "User can select a Payee from the saved list (name and bank)."
- Page: `/bank/send-money`
- Controls: Payee trigger | `getByTestId('payee-select')`; option list | `getByTestId('payee-select-options')`; options | `getByTestId('payee-select-option')`; selected-payee line | `getByTestId('payee-selected-summary')`
- Steps done: opened the list, read the options, selected the first, second and third payee in separate runs.
- Observed:
  - Options: "Rahul Sharma — Chase Bank", "Priya Mehta — Bank of America", "Amit Verma — Wells Fargo".
  - After selection, the trigger shows the raw payee ID: "payee-001" (also "payee-003"). Below it, `payee-selected-summary` shows "Chase Bank · ****6789".
- Network: client-side only
- Console: none
- Status: Behaves as required, because each saved payee can be selected and the list shows name and bank.
- Separate finding: after selection the field shows the raw ID "payee-001" instead of the payee name. The criterion does not cover the displayed value; see question 2.

### AC4 Review before confirm
- Criterion: "With valid account, payee, and amount (and optional note), Review & Send opens a review showing those details before final confirm."
- Page: `/bank/send-money`, modal dialog
- Controls:
  - Dialog | `getByTestId('send-money-confirm-dialog')` (role dialog, heading "Confirm Send Money")
  - Summary | `getByTestId('send-confirm-summary')`
  - Confirm & Send | `getByTestId('confirm-send-btn')`
  - Cancel | `getByTestId('cancel-confirm-send-btn')`
  - Close (X) | `getByRole('dialog').getByRole('button', { name: 'Close' })`
- Steps done: Everyday Checking, Priya Mehta, amount 4250, note "Rent share", Review & Send; read the summary. Separately, without a note (Rahul Sharma, 5000).
- Observed:
  - With a note: summary "From Everyday Checking / To Priya Mehta / Amount $4,250.00 / Note Rent share".
  - Without a note: "From Everyday Checking / To Rahul Sharma / Amount $5,000.00" (no Note row).
  - Nothing was saved before Confirm & Send: balances stayed 4250 and 12800 after the dialog's Cancel. The form kept its values after Cancel.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the review shows account, payee, amount and note, and nothing moves until confirm.

### AC5 No From Account
- Criterion: "Review & Send with no From Account shows Please select an account. and does not proceed."
- Page: `/bank/send-money`
- Controls: error | `getByTestId('send-money-error')` (role alert)
- Steps done: Review & Send on the empty form.
- Observed: "Please select an account."; URL stayed `/bank/send-money`; no dialog.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the exact message is shown and the flow stops.

### AC6 No Payee
- Criterion: "With account and amount but no Payee, validation blocks the send (exact message to confirm in the app)."
- Page: `/bank/send-money`
- Controls: error | `getByTestId('send-money-error')`
- Steps done: selected Everyday Checking, amount 10, no payee, Review & Send.
- Observed: "Please select a payee."; no dialog.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the send is blocked; the message to use is "Please select a payee."

### AC7 Full available balance
- Criterion: "Amount equal to full available balance: either consistent success (balance and transactions updated) or a clear block message."
- Page: `/bank/send-money` -> `/bank/send-money/confirmation`
- Controls (confirmation page): `send-money-confirmation-page`, heading `send-success-heading`, `send-ref-id`, `send-confirmation-summary`, `send-again-btn`, and a "Back to Dashboard" control (no test ID read).
- Steps done: from the seed state, Everyday Checking ($4,250.00), Priya Mehta, amount 4250, note "Rent share", Review & Send, Confirm & Send; read the page and the client state.
- Observed:
  - URL `/bank/send-money/confirmation`; text "Money Sent Successfully", "Your payment has been processed.", "Reference Number" "SND-20261208-6013", Payment Details "From Everyday Checking / To Priya Mehta / Amount $4,250.00 / Date Dec 8, 2026 / Note Rent share", buttons "Back to Dashboard", "Send Again".
  - State: Everyday Checking balance 4250 -> 0; High-Yield Savings unchanged at 12800; transactions 18 -> 19, new entry `{ accountId: "acc-checking-1", date: "2026-12-08", description: "Send Money — Priya Mehta (Rent share)", category: "Transfer", amount: -4250, type: "debit" }`; `lastSendResult` holds the reference, account, payee, amount, note and date.
  - The reference ID has the form `SND-YYYYMMDD-NNNN`; the number differs per run.
- Network: client-side only
- Console: none
- Status: Behaves as required, because the full-balance send succeeds and both the balance and the transactions update.

## Questions for the product owner

| # | AC | Question |
|---|---|---|
| 1 | AC2 | After selecting a From Account, the field shows the raw ID "acc-checking-1" instead of "Everyday Checking — $4,250.00". Is this a defect? (The review and confirmation show the name.) |
| 2 | AC3 | After selecting a Payee, the field shows "payee-001" instead of "Rahul Sharma". Is this a defect? |
| 3 | AC7 | The ticket allows either outcome. The app succeeds and leaves the account at $0.00. Do we accept success as the required behavior? |
| 4 | none | An amount above the balance ($5,000 from $4,250) passes Review & Send and the review dialog, and is blocked only after Confirm & Send, with "Insufficient funds. Available balance: $4,250.00." Should it be blocked at Review & Send instead? |
| 5 | none | An amount with three decimals ("10.555") is accepted and shown as "$10.56" in the review. Should it be rejected, or is rounding to cents the rule? |
| 6 | AC1 | Is "+ Add" payee in scope for SB-9? The dialog exists (Payee Name, Bank Name, Routing Number (9 digits), Account Number (8-17 digits)), but no criterion covers it. |
| 7 | AC1 | Note has no maximum length in the app. Is a limit required? |
| 8 | AC4 | Cancel in the review closes it and keeps the entered values. Cancel on the form goes to `/bank/dashboard`. Are these the intended behaviors? |
| 9 | AC7 | The new transaction has category "Transfer". Should external sends use a different category? |

## Not covered by the ticket

- Selected value display: after choosing a From Account or a Payee, the field shows the raw ID ("acc-checking-1", "acc-savings-1", "payee-001", "payee-003") instead of the name. The review dialog and confirmation page show names.
- Amount validation: empty, 0 and -5 each show "Please enter a valid amount." (same `send-money-error` alert). Over balance shows "Insufficient funds. Available balance: $4,250.00." only after Confirm & Send; the amount field is then cleared and the form stays on `/bank/send-money`; balances and transactions do not change.
- Message order: with nothing filled, only the account message shows; fields are checked one at a time (account, then payee, then amount).
- Review dialog exits: Cancel and Close (X). Cancel keeps the form values.
- Confirmation page `/bank/send-money/confirmation` with reference number, "Back to Dashboard" and "Send Again".
- Add New Payee dialog: `add-payee-name-input` ("Full name"), `add-payee-bank-input` ("e.g. Chase Bank"), `add-payee-routing-input` ("9-digit routing number"), `add-payee-account-input` ("8–17 digits"), `cancel-add-payee-btn`, `save-add-payee-btn` ("Add Payee"). Its validation and saving were not exercised.
- Sending from High-Yield Savings to a payee was taken to the review step only (summary "From High-Yield Savings / To Amit Verma / Amount $10.56"); not confirmed.
- Other roles: none named; `locked_user` cannot sign in, so it was not checked.
- Client state: `bank-app-v4` -> `state.accounts[username]`, `state.transactions[username]`, `state.payees` (holds the three saved payees with id, name, bankName, accountNumber, routingNumber; whether it is keyed by user was not confirmed), `state.lastSendResult`.
