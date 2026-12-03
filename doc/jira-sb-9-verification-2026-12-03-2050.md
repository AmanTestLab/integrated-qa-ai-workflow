# Jira SB-9 - Verification Report

- Generated: 2026-12-03 20:50 IST
- Scenarios file: doc/jira-sb-9-test-scenarios.md
- Browser: Playwright CLI (session started by `scripts/qa_browser.py` from the saved standard-user session; `--signed-out` for SB-9-SEND-024)
- Result: confirmed 3, corrected 0, defect candidates 2, re-layer 0, not observable 0, skipped 0

## Proposed changes

| ID | Before | Outcome | Proposed status | Proposed expected result |
|---|---|---|---|---|
| SB-9-SEND-019 | Verify | Defect candidate | Defect candidate | A 500-character note is accepted and shown in full on the review and the confirmation page, wrapped inside its container, with Confirm & Send visible. Observed: a 500-character note with spaces wraps correctly (dialog 369 px wide, Confirm & Send on screen). A 500-character note without spaces does not wrap: on the review the summary grows to 5390 px wide and Confirm & Send moves to x=5895 in a 1680 px viewport, out of reach; on the confirmation page the note is 5294 px wide. Open question 10. |
| SB-9-SEND-020 | Verify | Defect candidate | Defect candidate | Amount 10.005 is either rejected or rounded to $10.01 consistently. Observed: review and confirmation show "$10.01", but the stored amount is 10.005, the transaction amount is -10.005 and Everyday Checking becomes 4239.995. Displayed and stored amounts disagree. Open question 7. |
| SB-9-SEND-021 | Verify | Confirmed | Ready | High-Yield Savings, Amit Verma, amount 100: review shows From "High-Yield Savings", To "Amit Verma", Amount "$100.00"; confirmation page `/bank/send-money/confirmation` shows From "High-Yield Savings", Amount "$100.00"; savings balance 12800 -> 12700; Everyday Checking unchanged at 4250; new debit transaction "Send Money — Amit Verma", amount -100, on the savings account. |
| SB-9-SEND-023 | Verify | Confirmed | Ready | Note `<b>Lunch</b> <img src=x>` appears as the literal text "<b>Lunch</b> <img src=x>" on the review and the confirmation page (no `b` or `img` element rendered); the transaction description stores it as text; no console error. |
| SB-9-SEND-024 | Verify | Confirmed | Ready | Opening `/bank/send-money` with no session lands on `/bank/login`; the Send Money form is not shown. |

## Evidence

### SB-9-SEND-019
- Steps run: seed state; Everyday Checking, Rahul Sharma, amount 10; note of 500 characters (a) "Note Note ..." with spaces, (b) 500 x "N" with no spaces; Review & Send; Confirm & Send.
- Observed (a): review summary text 558 characters including labels, dialog x=655 width 369 height 485, no horizontal overflow, Confirm & Send at x=887 y=650; confirmation `confirm-note` 500 characters, page not wider than the viewport.
- Observed (b): review dialog box 384 px wide but its content scrolls to 5390 px; note element 5294 px wide (`white-space: normal`, `word-break: normal`); Confirm & Send at x=5895, y=538 (viewport 1680 x 906). Screenshot: the From, To and Amount values and both buttons are off screen to the right. A normal click on Confirm & Send timed out after 30 s; a DOM-dispatched click completed the send. Confirmation `confirm-note` 500 characters, 5294 px wide.
- URL: `/bank/send-money` (review), `/bank/send-money/confirmation`
- Network: GET /api/auth/get-session 200 only
- Console: none

### SB-9-SEND-020
- Steps run: seed state; Everyday Checking, Rahul Sharma, amount 10.005; Review & Send; Confirm & Send; read client state.
- Observed text: review Amount "$10.01"; confirmation `confirm-amount` "$10.01".
- State: `lastSendResult.amount` 10.005; first transaction amount -10.005; Everyday Checking balance 4239.995.
- URL: `/bank/send-money/confirmation`
- Network: GET /api/auth/get-session 200 only
- Console: none

### SB-9-SEND-021
- Steps run: seed state; High-Yield Savings, Amit Verma, amount 100; Review & Send; Confirm & Send.
- Observed text: dialog "Confirm Send Money | From | High-Yield Savings | To | Amit Verma | Amount | $100.00 | Cancel | Confirm & Send | Close"; confirmation From "High-Yield Savings", To "Amit Verma", Amount "$100.00".
- State: Everyday Checking 4250, High-Yield Savings 12700; transaction `accountId` acc-savings-1, description "Send Money — Amit Verma", category "Transfer", amount -100, type debit, date 2026-12-03.
- URL: `/bank/send-money/confirmation`
- Network: GET /api/auth/get-session 200 only
- Console: none

### SB-9-SEND-023
- Steps run: seed state; Everyday Checking, Rahul Sharma, amount 10, note `<b>Lunch</b> <img src=x>`; Review & Send; Confirm & Send.
- Observed text: review note "<b>Lunch</b> <img src=x>" in `send-confirm-summary` (0 `b`, 0 `img` elements); confirmation `confirm-note` "<b>Lunch</b> <img src=x>" (0 `b`, 0 `img` in `send-confirmation-summary`); transaction description "Send Money — Rahul Sharma (<b>Lunch</b> <img src=x>)".
- URL: `/bank/send-money/confirmation`
- Network: GET /api/auth/get-session 200 only
- Console: none

### SB-9-SEND-024
- Steps run: `qa_browser.py start --signed-out`; go to `/bank/send-money`.
- Observed: URL `https://qaplayground.com/bank/login`; `send-money-form` count 0; heading "SecureBank".
- Network: GET /api/auth/get-session 200 (twice)
- Console: none

## Skipped

None.
