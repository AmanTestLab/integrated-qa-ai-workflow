# Jira SB-7 - Test Strategy

- Source: doc/jira-sb-7-test-scenarios.md (21 scenarios, 20 Ready, 1 Defect candidate, 0 Verify)
- Goal: maximum coverage, minimum cost, fast feedback
- Ticket tag: `@SB-7`. Module tag: Bill Pay.

| Item | Value |
|---|---|
| Pyramid | UI 21, API 0. Bill payment makes no server request, so every rule is checked in the UI and, where it matters, through the `appState` fixture. |
| Smoke | 3 tests, about 30 seconds |
| Sanity | 8 tests, about 2 minutes |
| Feature | 9 tests to automate (1 more dropped), about 2 minutes |

## Principles applied

- No API layer: the only request on this flow is `GET /api/auth/get-session` (doc/jira-sb-7-verification-2026-12-02-1949.md). Balance and transaction-count checks read the app state through `appState` (note "state check").
- Each test starts from the saved seed session in a fresh context, so confirming a payment needs no cleanup afterwards. Tests that confirm a payment are marked `Automate with data reset` for that reason.
- `SB-7-BILLPAY-017` (10.555 rounds to $10.56) is dropped: value L, cost M, P3. The same dialog and confirmation checks are covered by 007 and 008.
- `SB-7-BILLPAY-018` is written with the correct expectation ("Everyday Checking" on the control), tagged `@defect-check` and wrapped in `test.fail(...)`.
- `SB-7-SEC-002` starts signed out with `EMPTY_STORAGE_STATE`.
- Dates: future-date tests must compute the date from the run date (for example today plus 8 days) and must not hard-code 2026-12-10. The expected "Dec 10, 2026" format is derived from the date used.
- The remaining product-owner questions (see the scenarios file) do not block automation. No `Verify` scenario is left.

## Smoke suite

- `SB-7-BILLPAY-001`: the page renders every field and action. Read-only.
- `SB-7-BILLPAY-004`: biller search narrows to "City Electric Co.". Read-only.
- `SB-7-BILLPAY-007`: Review Payment opens the Confirm dialog with the entered values. Stops before Confirm, so nothing is saved.

## Scenario decisions

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-7-BILLPAY-001 | UI | smoke | S | M | Automate now | Labels, buttons and helper text. |
| SB-7-BILLPAY-004 | UI | smoke | S | M | Automate now | Type "elec", one option left. |
| SB-7-BILLPAY-007 | UI | smoke | M | M | Automate now | Dialog values. The memo is not shown in the dialog. |
| SB-7-BILLPAY-008 | UI | sanity | M | H | Automate with data reset | Future date: "Payment Scheduled". State check: balance 4250, transaction count unchanged. Date from run date. |
| SB-7-BILLPAY-010 | UI | sanity | S | M | Automate now | "Please select an account." |
| SB-7-BILLPAY-011 | UI | sanity | S | M | Automate now | "Please select a biller." |
| SB-7-BILLPAY-012 | UI | sanity | S | M | Automate now | Parameterise over 0 and -5. "Please enter a valid amount." |
| SB-7-BILLPAY-013 | UI | sanity | M | H | Automate now | Refusal happens on Confirm. "Insufficient funds. Available balance: $4,250.00." State check: balance and count unchanged. |
| SB-7-BILLPAY-014 | UI | sanity | S | M | Automate now | Past date computed from the run date. "Payment date cannot be in the past." |
| SB-7-SEC-001 | UI | sanity | M | M | Automate with data reset | Memo `<b>x</b>` shown as text, no `b` element. No browser dialog. |
| SB-7-SEC-002 | UI | sanity | M | H | Automate now | Signed out, lands on the login page. |
| SB-7-BILLPAY-002 | UI | feature | S | M | Automate now | Two accounts with balances. |
| SB-7-BILLPAY-003 | UI | feature | S | M | Automate now | Ten billers on focus. |
| SB-7-BILLPAY-005 | UI | feature | S | M | Automate now | Selected biller summary. |
| SB-7-BILLPAY-006 | UI | feature | S | L | Automate now | Default date is today. Compare with the run date, not a literal. |
| SB-7-BILLPAY-009 | UI | feature | M | M | Automate with data reset | No memo: confirmation has no Memo row. |
| SB-7-BILLPAY-015 | UI | feature | S | L | Automate now | `No billers match "zzzz".` |
| SB-7-BILLPAY-016 | UI | feature | M | M | Automate now | Cancel keeps the form values. State check: balance and count unchanged. |
| SB-7-BILLPAY-018 | UI | feature | S | M | Automate now | Defect check, `@defect-check`, `test.fail(...)`. |
| SB-7-BILLPAY-019 | UI | feature | S | L | Automate now | Direct open of the confirmation route redirects to the form. |
| SB-7-BILLPAY-017 | UI | feature | M | L | Drop | Value L, cost M. Rounding display is not unique coverage. Replacement: SB-7-BILLPAY-007. |

## Counts

| By | Counts |
|---|---|
| Layer | UI 21, API 0 |
| Suite | smoke 3, sanity 8, feature 10 |
| Cost | S 13, M 8, L 0 |
| Value | H 3, M 14, L 4 |
| Decision | Automate now 17, Automate with data reset 3, Explore first 0, Isolated env only 0, Drop 1 |

Totals: 21 in each row (3 + 8 + 10 = 21; 13 + 8 = 21; 3 + 14 + 4 = 21; 17 + 3 + 1 = 21). Automated tests: 20.

## Actions before automation

- No `Explore first` items.
- Extend the existing `e2e/pages/BillPayPage.ts` (it already has the form, review and confirm locators). Add the dialog, error, memo, biller-summary and confirmation locators from doc/jira-sb-7-app-mapping.md, and a confirmation page class if needed.
- Add the messages to `e2e/testData/messages.ts` and the SB-7 values (billers, accounts, memo text) to `e2e/testData/`.
- Tag every test with `@SB-7`.
