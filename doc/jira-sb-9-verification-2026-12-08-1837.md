# Jira SB-9 - Verification Report

- Generated: 2026-12-08 18:37 IST
- Scenarios file: doc/jira-sb-9-test-scenarios.md
- Browser: Playwright CLI (`npx playwright cli -s=qa`) from the saved seed session (`.auth/standard.json`), viewport 1680x906. No strategy exists yet (Jira pipeline: verify runs before strategy), so every `Verify` scenario was selected.
- Result: confirmed 1, corrected 0, defect candidates 0, re-layer 0, not observable 0, skipped 0

## Proposed changes

| ID | Before | Outcome | Proposed status | Proposed expected result |
|---|---|---|---|---|
| SB-9-SEND-005 | Verify | Confirmed | Ready | Choose Everyday Checking, Rahul Sharma, amount 25, note `<b>QA</b><img src=x>`, Review & Send, Confirm & Send. The review summary and the confirmation page's Payment Details both show Note as the literal text `<b>QA</b><img src=x>`; neither contains a `b` or `img` element from it; the saved note and the new transaction description ("Send Money — Rahul Sharma (<b>QA</b><img src=x>)") keep the text unchanged; no console errors or warnings. |

## Evidence

### SB-9-SEND-005

- Steps run: seed state on `/bank/send-money`; From Account "Everyday Checking"; Payee "Rahul Sharma"; Amount 25; Note `<b>QA</b><img src=x>`; Review & Send; Confirm & Send.
- Observed text:
  - Review dialog (`send-confirm-summary`): "From Everyday Checking / To Rahul Sharma / Amount $25.00 / Note <b>QA</b><img src=x>". Elements inside: `b` 0, `img` 0.
  - Confirmation (`send-confirmation-summary`): "Payment Details / From Everyday Checking / To Rahul Sharma / Amount $25.00 / Date Dec 8, 2026 / Note <b>QA</b><img src=x>". Elements inside: `b` 0, `img` 0. Images with `src="x"` on the whole page: 0.
  - Heading "Money Sent Successfully".
  - Client state: `lastSendResult.note` = `<b>QA</b><img src=x>`; newest transaction description "Send Money — Rahul Sharma (<b>QA</b><img src=x>)".
- URL: `/bank/send-money/confirmation`
- Network: `GET /api/auth/get-session 200` (page load); no other app requests.
- Console: none (0 errors, 0 warnings)

## Skipped

None.
