# jira-sb-7 - Verification Report

- Generated: 2026-12-02 19:49
- Scenarios file: doc/jira-sb-7-test-scenarios.md
- Browser: playwright-test server from the seed test (seed/seed.spec.ts, project seed). Each scenario started from the saved seed state of `standard_user`, restored from a `sessionStorage` backup, then ran through one batched Playwright script (`browser_run_code_unsafe`) that returned only the values below.
- Result: confirmed 11, corrected 1, defect candidates 0 new (BILLPAY-018 stays as it was), re-layer 0, not observable 0, skipped 0
- Not collected: network requests and console messages were not recorded per scenario in the batch. The mapping run (doc/jira-sb-7-app-mapping.md) saw only `GET /api/auth/get-session` and no console errors on this flow.

## Proposed changes

| ID | Before | Outcome | Proposed status | Proposed expected result |
|---|---|---|---|---|
| SB-7-BILLPAY-009 | Verify | Confirmed | Ready | Memo is optional: the dialog opens and the confirmation page shows "Payment Scheduled" with From, Biller, Amount and Payment Date. The Memo row is not shown. |
| SB-7-BILLPAY-010 | Verify | Confirmed | Ready | No dialog opens. The message "Please select an account." appears. Only this first error shows. |
| SB-7-BILLPAY-011 | Verify | Confirmed | Ready | No dialog opens. The message "Please select a biller." appears. |
| SB-7-BILLPAY-012 | Verify | Confirmed | Ready | For an amount of 0 or -5: no dialog opens and "Please enter a valid amount." appears. |
| SB-7-BILLPAY-013 | Verify | Corrected | Ready | Review Payment opens the dialog showing "$5,000.00". Confirm Payment closes it and shows "Insufficient funds. Available balance: $4,250.00." on the form. Everyday Checking stays 4250 and the transaction count stays 18. |
| SB-7-BILLPAY-014 | Verify | Confirmed | Ready | For a past date (2026-11-01): no dialog opens and "Payment date cannot be in the past." appears. |
| SB-7-BILLPAY-015 | Verify | Confirmed | Ready | After typing "zzzz" no biller option is listed and the text `No billers match "zzzz".` appears. |
| SB-7-BILLPAY-016 | Verify | Confirmed | Ready | The dialog closes. The form keeps amount "10", date "2026-12-10", memo "keep me" and the biller summary "City Electric Co. — Ref: ACC-0042". URL stays `/bank/bill-pay`. Balance stays 4250 and the transaction count stays 18. |
| SB-7-BILLPAY-017 | Verify | Confirmed | Ready | An amount of 10.555 is rounded to "$10.56" in both the dialog and the confirmation page. Balance stays 4250 (future date). |
| SB-7-BILLPAY-019 | Verify | Confirmed | Ready | Opening `/bank/bill-pay/confirmation` directly redirects to `/bank/bill-pay` and shows the empty form without an error. |
| SB-7-SEC-001 | Verify | Confirmed | Ready | The memo `<b>x</b>` shows as the text `<b>x</b>`. The markup is escaped (`&lt;b&gt;x&lt;/b&gt;`) and no `b` element exists. |
| SB-7-SEC-002 | Verify | Confirmed | Ready | With the app state and cookies cleared, opening `/bank/bill-pay` lands on `/bank/login` ("Sign in to your account"). The bill form is not shown. |

BILLPAY-018 stays `Defect candidate`. The control still showed "acc-checking-1" after selection in runs 011, 012, 013, 014 and 016.

## Evidence

### SB-7-BILLPAY-009
- Steps run: Everyday Checking, City Electric, amount 10, date 2026-12-10, no memo, Review Payment, Confirm Payment.
- Observed text: dialog "Confirm Bill Payment | From | Everyday Checking | Biller | City Electric Co. | Reference | ACC-0042 | Amount | $10.00 | Payment Date | 2026-12-10 | Cancel | Confirm Payment | Close". Confirmation heading "Payment Scheduled"; details "From | Everyday Checking | Biller | City Electric Co. | Amount | $10.00 | Payment Date | Dec 10, 2026". The memo element is absent.
- URL: https://qaplayground.com/bank/bill-pay/confirmation

### SB-7-BILLPAY-010
- Steps run: opened the form, clicked Review Payment with nothing filled.
- Observed text: "Please select an account." (test ID `bill-pay-error`, role alert) above the form.
- URL: https://qaplayground.com/bank/bill-pay, no dialog.

### SB-7-BILLPAY-011
- Steps run: account chosen, amount 10, no biller, Review Payment.
- Observed text: "Please select a biller."
- URL: https://qaplayground.com/bank/bill-pay, no dialog.

### SB-7-BILLPAY-012
- Steps run: account and biller chosen, amount 0, then amount -5, Review Payment each time.
- Observed text: "Please enter a valid amount." in both runs. The amount input also reports the browser message "Value must be greater than or equal to 0.01."
- URL: https://qaplayground.com/bank/bill-pay, no dialog.

### SB-7-BILLPAY-013
- Steps run: account, biller, amount 5000, Review Payment, Confirm Payment.
- Observed text: dialog Amount "$5,000.00", Payment Date "2026-12-02". After Confirm Payment the dialog closes and the form shows "Insufficient funds. Available balance: $4,250.00."
- State: Everyday Checking 4250, transactions 18.
- URL: https://qaplayground.com/bank/bill-pay

### SB-7-BILLPAY-014
- Steps run: amount 10, date 2026-11-01, Review Payment.
- Observed text: "Payment date cannot be in the past." The date input also reports the browser message "Value must be 02/12/2026 or later."
- URL: https://qaplayground.com/bank/bill-pay, no dialog.

### SB-7-BILLPAY-015
- Steps run: focused the Biller field, typed "zzzz".
- Observed text: `No billers match "zzzz".` shown in the Biller section; 0 options.
- URL: https://qaplayground.com/bank/bill-pay

### SB-7-BILLPAY-016
- Steps run: filled all fields with amount 10, date 2026-12-10, memo "keep me"; Review Payment; Cancel in the dialog.
- Observed: 0 dialogs open; amount "10", date "2026-12-10", memo "keep me", biller summary "City Electric Co. — Ref: ACC-0042".
- State: before and after both Everyday Checking 4250, transactions 18.
- URL: https://qaplayground.com/bank/bill-pay

### SB-7-BILLPAY-017
- Steps run: amount 10.555, date 2026-12-10, Review Payment, Confirm Payment.
- Observed text: dialog Amount "$10.56"; confirmation Amount "$10.56".
- State: Everyday Checking 4250, transactions 18.
- URL: https://qaplayground.com/bank/bill-pay/confirmation

### SB-7-BILLPAY-019
- Steps run: opened `/bank/bill-pay/confirmation` directly from the seed state.
- Observed: the page shows the empty Pay a Bill form with no error.
- URL: https://qaplayground.com/bank/bill-pay (redirected)

### SB-7-SEC-001
- Steps run: memo `<b>x</b>`, amount 10, date 2026-12-10, Review Payment, Confirm Payment.
- Observed text: memo text "<b>x</b>"; inner HTML "&lt;b&gt;x&lt;/b&gt;"; 0 `b` child elements. No browser dialog was used.
- URL: https://qaplayground.com/bank/bill-pay/confirmation

### SB-7-SEC-002
- Steps run: removed the app state key from `localStorage`, cleared cookies, opened `/bank/bill-pay`.
- Observed text: "Sign in to your account", with Username, Password and Sign In. The bill form is not shown.
- URL: https://qaplayground.com/bank/login

## Skipped

| ID | Reason |
|---|---|
| none | Every `Verify` scenario was run. |
