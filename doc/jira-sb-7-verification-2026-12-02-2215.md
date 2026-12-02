# Jira SB-7 - Verification Report

- Generated: 2026-12-02 22:15
- Scenarios file: doc/jira-sb-7-test-scenarios.md
- Browser: Playwright CLI (session started by `scripts/qa_browser.py` from the saved standard-user session)
- Correction (found while automating, same day): BILL-008 was recorded as "no message". That was wrong: the messages appear in an alert (`bill-pay-error`) above the form, outside the form text that was read. See the BILL-008 evidence.
- Result: confirmed 6, corrected 2, defect candidates 0, re-layer 0, not observable 0, skipped 0

## Proposed changes
| ID | Before | Outcome | Proposed status | Proposed expected result |
|---|---|---|---|---|
| SB-7-BILL-008 | Verify | Corrected | Ready | With From Account, Biller or Amount empty, Review Payment does not open the dialog and the URL stays `/bank/bill-pay`. No message is shown (none in the form text, no native validation message for the empty fields). Flagged for review: the title says "shows a message" and the ticket names none (Q3). |
| SB-7-BILL-009 | Verify | Confirmed | Ready | Amount 0 or -5: Review Payment does not open the dialog; the amount field's native validation message is "Value must be greater than or equal to 0.01." |
| SB-7-BILL-010 | Verify | Corrected | Ready | Amount 4250.01 from Everyday Checking ($4,250.00): Review Payment opens the dialog; after Confirm Payment the page stays on `/bank/bill-pay`, shows "Insufficient funds. Available balance: $4,250.00." and the balance stays 4250. The block happens at confirm, not at review. |
| SB-7-BILL-011 | Verify | Confirmed | Ready | With 2026-12-01 typed in the date field, Review Payment does not open the dialog; the date field's native validation message is "Value must be 02/12/2026 or later." (today is 2026-12-02). |
| SB-7-BILL-012 | Verify | Confirmed | Ready | Searching "zzz" lists 0 biller options and shows the text `No billers match "zzz".` |
| SB-7-BILL-013 | Verify | Confirmed | Ready | Amount 0.01: the dialog shows "Amount $0.01" (Biller City Electric Co., Reference ACC-0042, Payment Date 2026-12-02). |
| SB-7-BILL-015 | Verify | Confirmed | Ready | After confirming 25.50 dated 2026-12-09, Everyday Checking stays 4250, the dashboard shows Total Net Worth "$17,050.00" and Net Change "+$0.00". The account is not debited at scheduling. |
| SB-7-BILL-016 | Verify | Confirmed | Ready | Memo `<b>x</b>` appears on the confirmation page as the escaped text `&lt;b&gt;x&lt;/b&gt;` with 0 `b` elements, under the title "Payment Scheduled". |

## Evidence
### SB-7-BILL-008
- Steps run: restored seed; `/bank/bill-pay`; clicked Review Payment with everything empty; then with only From Account chosen; then with From Account and Biller chosen.
- Observed text (corrected): alert `bill-pay-error` shows "Please select an account." with nothing chosen, "Please select a biller." with account only, "Please enter a valid amount." with account and biller. The first reading looked only inside the form and missed it. No dialog.
- URL: `/bank/bill-pay` each time.
- Network: no requests
- Console: none

### SB-7-BILL-009
- Steps run: seed; From "Everyday Checking — $4,250.00"; Biller City Electric Co.; Amount 0, then -5; Review Payment.
- Observed text: "Value must be greater than or equal to 0.01." (amount input validation message). No dialog.
- URL: `/bank/bill-pay`
- Network: no requests
- Console: none

### SB-7-BILL-010
- Steps run: seed; same form; Amount 4250.01; Review Payment (dialog opened); Confirm Payment.
- Observed text: "Insufficient funds. Available balance: $4,250.00." as a toast and in the page text above the form. Dialog closed.
- URL: `/bank/bill-pay`
- Network: no requests besides the session check
- Console: none

### SB-7-BILL-011
- Steps run: seed; From, Biller, Amount 10; Payment Date 2026-12-01; Review Payment.
- Observed text: date input validation message "Value must be 02/12/2026 or later." No dialog.
- URL: `/bank/bill-pay`
- Network: no requests
- Console: none

### SB-7-BILL-012
- Steps run: seed; clicked the Biller field; typed "zzz".
- Observed text: `No billers match "zzz".` 0 `biller-option` elements.
- URL: `/bank/bill-pay`
- Network: no requests
- Console: none

### SB-7-BILL-013
- Steps run: seed; From, Biller, Amount 0.01; Review Payment.
- Observed text: dialog "Confirm Bill Payment / From Everyday Checking / Biller City Electric Co. / Reference ACC-0042 / Amount $0.01 / Payment Date 2026-12-02".
- URL: `/bank/bill-pay`
- Network: no requests
- Console: none

### SB-7-BILL-015
- Steps run: seed; From Everyday Checking, Biller City Electric Co., Amount 25.50, Payment Date 2026-12-09; Review Payment; Confirm Payment; read state; opened Accounts and Dashboard.
- Observed text: Dashboard "Total Net Worth $17,050.00", "Net Change +$0.00". Everyday Checking balance in client state 4250 before and after.
- URL: `/bank/bill-pay/confirmation`, then `/bank/accounts`, `/bank/dashboard`.
- Network: `GET /api/auth/get-session` 200 only
- Console: none

### SB-7-BILL-016
- Steps run: same payment as BILL-015 with Memo `<b>x</b>`.
- Observed text: memo cell innerHTML `&lt;b&gt;x&lt;/b&gt;`, 0 `b` elements, title "Payment Scheduled".
- URL: `/bank/bill-pay/confirmation`
- Network: no requests besides the session check
- Console: none

## Skipped
| ID | Reason |
|---|---|
| SB-7-BILL-001 to 007, 014 | Already `Ready` (observed in the app mapping); not selected. |
