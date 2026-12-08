# Jira SB-9 - Test Scenarios

- Source: `doc/jira-sb-9-context.md` (ticket SB-9, "Send Money") and `doc/jira-sb-9-app-mapping.md` (live app, 2026-12-08 18:33 IST; AC2 and AC3 reclassified to Behaves as required on user instruction).
- Ticket tag for automation: `@SB-9`. Every ID carries the prefix `SB-9-`.
- Legend: type tag in each scenario title, priority P1-P3, status Ready / Verify / Defect candidate (see [legend](../.claude/skills/qa-scenarios/legend.md)).
- Scope: limited to 5 scenarios by the skill's rule. Coverage left out is listed under "Scenario coverage check".
- Summary: 5 scenarios; 5 Ready, 0 Verify, 0 Defect candidate.
- Status: approved as written (user approval, 2026-12-08). Jira: titles posted as comment 10016; SB-9 moved to `TC Creation In Progress` via transition 2 on 2026-12-08.

| Tag | P1 | P2 | P3 | Total |
|---|---:|---:|---:|---:|
| [POS] | 2 | 0 | 0 | 2 |
| [NEG] | 0 | 2 | 0 | 2 |
| [EDGE] | 0 | 0 | 0 | 0 |
| [API] | 0 | 0 | 0 | 0 |
| [SEC] | 0 | 1 | 0 | 1 |
| Total | 2 | 3 | 0 | 5 |

## Preconditions and test data

- App: SecureBank at `https://qaplayground.com/bank/`, page `/bank/send-money`.
- Default precondition: signed in as published test user `standard_user` from the seed state, on `/bank/send-money`.
- Seed accounts: Everyday Checking $4,250.00, High-Yield Savings $12,800.00.
- Seed payees (name — bank): Rahul Sharma — Chase Bank, Priya Mehta — Bank of America, Amit Verma — Wells Fargo.
- Seed transactions for `standard_user`: 18.
- Sends change only the browser-held state (`bank-app-v4`) of the test's own context; each test starts from the seed session, so balances can be asserted exactly. Nothing destructive to shared data.
- No server request is made by the send flow (only `GET /api/auth/get-session` on page load), so there are no `[API]` scenarios. Rules are checked in the UI and in client state.

## Send Money

| ID | Priority | Status | Title | Expected result | Trace |
|---|---|---|---|---|---|
| SB-9-SEND-001 | P1 | Ready | [POS] Review & Send with account, payee, amount and note opens a review of those details | Choose Everyday Checking, Priya Mehta, amount 4250, note "Rent share", then Review & Send. A dialog "Confirm Send Money" shows From "Everyday Checking", To "Priya Mehta", Amount "$4,250.00", Note "Rent share". Balances are unchanged (4250 / 12800) until Confirm & Send. | AC2, AC3, AC4 (mapping: as required) |
| SB-9-SEND-002 | P1 | Ready | [POS] Sending the full available balance succeeds and updates balance and transactions | Same data as SEND-001, then Confirm & Send. URL `/bank/send-money/confirmation`; heading "Money Sent Successfully"; a reference number in the form `SND-YYYYMMDD-NNNN`; Everyday Checking balance $0.00; High-Yield Savings unchanged at $12,800.00; transactions 18 -> 19 with a new debit of -4250 on Everyday Checking, description "Send Money — Priya Mehta (Rent share)". | AC7 (mapping: as required); question 3 |
| SB-9-SEND-003 | P2 | Ready | [NEG] Review & Send with no From Account shows Please select an account. and does not proceed | On the empty form, Review & Send. The alert shows "Please select an account."; URL stays `/bank/send-money`; no review dialog. | AC5 (ticket quotes message; mapping: as required) |
| SB-9-SEND-004 | P2 | Ready | [NEG] Review & Send with account and amount but no Payee is blocked with Please select a payee. | Choose Everyday Checking, amount 10, no payee, Review & Send. The alert shows "Please select a payee."; no review dialog; balances unchanged. | AC6 (mapping: as required) |
| SB-9-SEND-005 | P2 | Ready | [SEC] A note containing markup is shown as plain text in the review and confirmation | Choose Everyday Checking, Rahul Sharma, amount 25, note `<b>QA</b><img src=x>`, Review & Send, Confirm & Send. The review summary and the confirmation page's Payment Details both show Note as the literal text `<b>QA</b><img src=x>`; neither contains a `b` or `img` element from it; the saved note and the new transaction description ("Send Money — Rahul Sharma (<b>QA</b><img src=x>)") keep the text unchanged; no console errors or warnings. | Note field (AC1, AC4); verified 2026-12-08 (doc/jira-sb-9-verification-2026-12-08-1837.md) |

### Open questions affecting these scenarios

From the app mapping's questions for the product owner. Not answered; no answer is assumed.

| # | Affects | Question |
|---|---|---|
| 1 | SEND-001 | After selecting a From Account, the field shows the raw ID "acc-checking-1" instead of "Everyday Checking — $4,250.00". Is this a defect? (The review and confirmation show the name.) |
| 2 | SEND-001 | After selecting a Payee, the field shows "payee-001" instead of "Rahul Sharma". Is this a defect? |
| 3 | SEND-002 | The ticket allows either success or a block for a full-balance send. The app succeeds and leaves the account at $0.00. Is success the required behavior? |
| 4 | none | An amount above the balance passes Review & Send and is blocked only after Confirm & Send with "Insufficient funds. Available balance: $4,250.00." Should it be blocked at Review & Send? |
| 5 | none | "10.555" is accepted and shown as "$10.56". Reject, or round to cents? |
| 6 | none | Is "+ Add" payee in scope for SB-9? |
| 7 | SEND-005 | Is there a maximum note length? |
| 8 | SEND-001 | Review Cancel keeps the form values; form Cancel goes to `/bank/dashboard`. Intended? |
| 9 | SEND-002 | The new transaction's category is "Transfer". Should external sends use another category? |

## API

None. The send flow is client-side only (mapping Network: only `GET /api/auth/get-session`).

## Security

SB-9-SEND-005 (above). The payload is non-executing; the check asserts the rendered text, not a dialog.

## Scenario coverage check

| Criterion / item | Scenario | Note |
|---|---|---|
| AC1 page and form elements | none of its own | Left out by the 5-scenario limit. The controls are exercised by every scenario; their labels and placeholders ("$", "0.00", "Note (optional)") are not asserted. |
| AC2 select From Account | SEND-001 | Selection exercised; the option list text ("Everyday Checking — $4,250.00", "High-Yield Savings — $12,800.00") is not asserted. |
| AC3 select Payee | SEND-001 | Selection exercised; the option list text (name — bank) is not asserted. |
| AC4 review before confirm | SEND-001 | |
| AC5 no From Account | SEND-003 | |
| AC6 no Payee | SEND-004 | |
| AC7 full balance | SEND-002 | |
| Amount validation (empty, 0, negative, over balance, 3 decimals) | none | Left out by the limit; observed messages are in the mapping. |
| Selected value shows raw ID | none | Pending questions 1 and 2. |
| Add payee, Cancel paths, Send Again | none | Left out by the limit. |

- IDs unique: yes. Every title has one type tag: yes.
- Module accepts input: has [POS] (2), [NEG] (2), [SEC] (1).
