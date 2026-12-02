# Jira SB-7 - App Mapping

- Context: doc/jira-sb-7-context.md
- Generated: 2026-12-02
- Tooling: Playwright CLI (session started by `scripts/qa_browser.py` from the saved standard-user session)
- Result: as required 6, differently 0, not present 0, not observable 1 (AC7 partly)

## Criteria
| AC | Criterion (as written) | Page / route | Status |
|---|---|---|---|
| AC1 | User should be able to select a source account from the From Account dropdown. | /bank/bill-pay | Behaves as required |
| AC2 | User should be able to search and select a biller from the Biller field. | /bank/bill-pay | Behaves as required |
| AC3 | User should be able to enter the payment amount. | /bank/bill-pay | Behaves as required |
| AC4 | User should be able to select a payment date. | /bank/bill-pay | Behaves as required |
| AC5 | User should be able to enter an optional memo. | /bank/bill-pay | Behaves as required |
| AC6 | User should be able to click Review Payment to proceed with payment review. | /bank/bill-pay | Behaves as required |
| AC7 | If a future payment date is selected, the payment should be queued for the scheduled date. | /bank/bill-pay, /bank/bill-pay/confirmation | Not observable here (partly) |

## Details
### AC1 From Account
- Criterion: "User should be able to select a source account from the From Account dropdown."
- Page: /bank/bill-pay (heading "Pay a Bill")
- Controls: From Account | `getByTestId('bill-pay-from-select')`; options `getByTestId('bill-pay-from-option')`
- Steps done: opened the dropdown, chose the first account.
- Observed: options "Everyday Checking — $4,250.00" and "High-Yield Savings — $12,800.00". After selecting, the trigger text read "acc-checking-1" (the account ID, not the name) when read with `innerText`.
- Network: client-side only
- Console: none
- Status: Behaves as required, because an account can be selected. The trigger showing the raw ID "acc-checking-1" instead of the account name is worth a question (Q1).

### AC2 Biller search and select
- Criterion: "User should be able to search and select a biller from the Biller field."
- Controls: Biller search | `getByTestId('biller-search-input')` (placeholder "Search billers…"); options `getByTestId('biller-option')`; selected `getByTestId('biller-selected-summary')`; extra button `getByTestId('add-biller-btn')` ("Add")
- Steps done: clicked the field, read the list, typed "elec", chose the result.
- Observed: the list has 10 billers: City Electric Co. (Ref: ACC-0042), Metro Water Utility (ACC-7731), FastNet Internet (ACC-2219), Pacific Gas & Power (ACC-3345), Skyline Cable TV (ACC-5567), Verizon Wireless (ACC-8890), SafeGuard Insurance (ACC-1123), GreenWaste Disposal (ACC-4456), StreamMax (ACC-9901), AT&T Landline (ACC-1145). Typing "elec" leaves only "City Electric Co. Ref: ACC-0042". After selecting, the summary shows "City Electric Co. — Ref: ACC-0042" and the search input value is empty.
- Network: client-side only
- Console: none
- Status: Behaves as required.

### AC3 Amount
- Criterion: "User should be able to enter the payment amount."
- Controls: Amount | `getByTestId('bill-amount-input')` (type number, placeholder "0.00")
- Steps done: entered 25.50.
- Observed: the review dialog shows "Amount $25.50".
- Network: client-side only
- Console: none
- Status: Behaves as required.

### AC4 Payment date
- Criterion: "User should be able to select a payment date."
- Controls: Payment Date | `getByTestId('bill-payment-date-input')` (type date)
- Steps done: read the default, then entered 2026-12-09 (7 days ahead).
- Observed: default value 2026-12-02 (today), `min` attribute 2026-12-02. Helper text: "Scheduling a future date will queue the payment." The review dialog shows "Payment Date 2026-12-09".
- Network: client-side only
- Console: none
- Status: Behaves as required.

### AC5 Memo
- Criterion: "User should be able to enter an optional memo."
- Controls: Memo (optional) | `getByTestId('bill-memo-input')` (placeholder "e.g. June invoice")
- Steps done: entered "Dec bill".
- Observed: the confirmation page shows "Memo Dec bill". The review dialog does not show the memo.
- Network: client-side only
- Console: none
- Status: Behaves as required.

### AC6 Review Payment
- Criterion: "User should be able to click Review Payment to proceed with payment review."
- Controls: Review Payment | `getByTestId('review-bill-btn')` (submit); Cancel | `getByTestId('cancel-bill-btn')`
- Steps done: clicked Review Payment with a complete form. Also clicked it with only From Account chosen.
- Observed: a dialog opens with "Confirm Bill Payment / From Everyday Checking / Biller City Electric Co. / Reference ACC-0042 / Amount $25.50 / Payment Date 2026-12-09 / Cancel / Confirm Payment". Test IDs: `bill-confirm-summary`, `cancel-confirm-bill-btn`, `confirm-bill-btn`. With biller, amount or other fields empty, the URL stays /bank/bill-pay and no message text was found in the form.
- Network: client-side only
- Console: none
- Status: Behaves as required.

### AC7 Future date is queued
- Criterion: "If a future payment date is selected, the payment should be queued for the scheduled date."
- Steps done: confirmed a payment of 25.50 to City Electric Co. dated 2026-12-09 (browser-held test state only, then closed the session).
- Observed: lands on /bank/bill-pay/confirmation. Text: "Payment Scheduled / Your bill payment has been submitted. / Reference Number BILL-20261202-3159 / From Everyday Checking / Biller City Electric Co. / Amount $25.50 / Payment Date Dec 9, 2026 / Memo Dec bill". State key `lastBillPayResult` holds `paymentDate` "2026-12-09". The Transactions page's first row stayed "Jun 22, 2026 Everyday Checking Direct Deposit - ACME Corp", so no Dec 9 transaction is listed. The title reads "Payment Scheduled", not "Payment Submitted" as for a same-day payment (not run in this session; SB-5 recorded the same-day flow).
- Network: client-side only (the only /api/ call is `GET /api/auth/get-session` 200)
- Console: none
- Status: Not observable here, because the app shows "Payment Scheduled" and posts no transaction, but the balance effect and a later posting on the date can't be seen in one session. Balances after the payment were not read in this run.

## Questions for the product owner
| # | AC | Question |
|---|---|---|
| Q1 | AC1 | The From Account trigger shows the raw account ID ("acc-checking-1") after selection, while the list shows "Everyday Checking - $4,250.00". Which text should the trigger show? |
| Q2 | AC3 | What are the minimum and maximum amounts, and how many decimals are allowed? What happens with 0, a negative amount, or an amount above the account balance? |
| Q3 | AC6 | Which message should appear when a required field (account, biller, amount) is empty? The app shows none that was found. |
| Q4 | AC4 | The date input has `min` set to today. Should a past date be rejected with a message, since the control can still be typed into? |
| Q5 | AC7 | Is the balance debited at scheduling or on the payment date? Where does the user see queued payments, and can one be cancelled? |
| Q6 | AC5 | What is the memo maximum length, and should the memo appear in the review dialog? |
| Q7 | AC2 | The Biller field has an "Add" button. Is adding a biller in scope for this story? |

## Not covered by the ticket
- Confirm step ("Confirm Payment") and the confirmation page, which the title "Submit a Bill Payment" implies but no criterion covers.
- Cancel on the form and in the dialog (Cancel, Close).
- "Pay Another Bill" and "Back to Dashboard" on the confirmation page.
- Same-day payment: posting to Transactions, balance and dashboard changes (seen in SB-5).
- Empty-search result for the biller list, and the "Add" biller flow.
- Other roles (`locked_user`, `overdraft_user`) and an account with a low balance.
- Special characters in the memo (for example markup).
