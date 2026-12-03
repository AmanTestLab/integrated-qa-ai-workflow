# Jira SB-9 - Test Strategy

- Source: `doc/jira-sb-9-test-scenarios.md` (25 scenarios; 21 Ready, 0 Verify, 4 Defect candidate, after `doc/jira-sb-9-verification-2026-12-03-2050.md`)
- Goal: maximum coverage, minimum cost, fast feedback
- Ticket tag: every test uses `@SB-9` and module tag `@send-money`; run with `npx playwright test --grep @SB-9` from `e2e/`.
- Pyramid shape: UI 25, API 0. Send Money is client-side only: the only request is `GET /api/auth/get-session`. Balances and transactions are read through the `appState` fixture (state check), not scraped from other pages.

| Suite | Count | Estimated runtime | Target |
|---|---:|---|---|
| smoke | 5 | under 40 seconds | under 3 minutes |
| sanity | 12 | under 2 minutes | under 10 minutes per module |
| feature | 8 | under 1.5 minutes | nightly or on demand |

## Principles applied

1. No API layer: there is no send endpoint, so every rule (validation, balance debit, transaction record, over-balance block) is a UI check with a state check through `appState`. No `[API]` scenarios exist, so nothing is re-layered or dropped for that reason.
2. Mutating sends (SB-9-SEND-007, 008, 011, 015, 019, 020, 021, 023) are `Automate now` with `@mutating`: they change only their own test context's browser state, and each test starts from the seed session, so no reset step is needed (same approach as SB-5).
3. SB-9-SEND-007 is in smoke even though it mutates: it is the single check that proves money actually moves (P1, value H). The mutation is confined to its own context.
4. Defect candidates (SB-9-SEND-003, 005, 019, 020) are automated as `@defect-check` with the expected result from the scenario and `test.fail(...)`. Each stays open until the product owner answers its question (1, 2, 10, 7); the expected results must not be weakened to match the app.
5. Overlaps kept on purpose: SB-9-SEND-018 (only the first message shows) and SB-9-SEND-009 use the same action but assert different things; SB-9-SEND-014 repeats SB-9-SEND-013's message for a negative value. Both are cost S and kept in feature rather than dropped.
6. SB-9-SEND-019 asserts layout (note wraps, Confirm & Send inside the viewport); it uses element geometry, not a screenshot comparison, to keep it stable. Cost M.

## Smoke suite

| ID | Why in smoke |
|---|---|
| SB-9-SEND-001 | P1: the Send Money page and form render (AC1). Read-only. |
| SB-9-SEND-006 | P1: Review & Send opens the review with the entered details (AC4). No send. |
| SB-9-SEND-007 | P1: Confirm & Send completes and debits the balance (AC4). The only money-movement check; own-context mutation. |
| SB-9-SEND-009 | P1: missing From Account is blocked with "Please select an account." (AC5). |
| SB-9-SEND-010 | P1: missing payee is blocked with "Please select a payee." (AC6). |

## Scenario decisions

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-9-SEND-001 | UI | smoke | S | M | Automate now | Heading, subtitle, field labels, placeholders and buttons. |
| SB-9-SEND-006 | UI | smoke | S | M | Automate now | Assert dialog details; no confirm. |
| SB-9-SEND-007 | UI | smoke | M | H | Automate now | `@mutating`; confirmation page text and reference format; balance 4250 -> 4240 and new transaction via state check. |
| SB-9-SEND-009 | UI | smoke | S | M | Automate now | Exact message; no dialog. |
| SB-9-SEND-010 | UI | smoke | S | M | Automate now | Exact message; no dialog. |
| SB-9-SEND-002 | UI | sanity | S | M | Automate now | Option texts with balances. |
| SB-9-SEND-003 | UI | sanity | S | M | Automate now | `@defect-check`, `test.fail`; field should show "Everyday Checking", shows "acc-checking-1". Question 1. |
| SB-9-SEND-004 | UI | sanity | S | M | Automate now | Option texts with name and bank. |
| SB-9-SEND-005 | UI | sanity | S | M | Automate now | `@defect-check`, `test.fail`; field should show "Rahul Sharma", shows "payee-001". Question 2. |
| SB-9-SEND-008 | UI | sanity | M | M | Automate now | `@mutating`; no Note row on review; confirm succeeds. |
| SB-9-SEND-011 | UI | sanity | M | H | Automate now | `@mutating`; full balance 4250 -> 0, savings unchanged, transactions +1 (state check). Question 3 open; asserts observed success branch. |
| SB-9-SEND-012 | UI | sanity | S | M | Automate now | Empty amount message. |
| SB-9-SEND-013 | UI | sanity | S | M | Automate now | Zero amount message. |
| SB-9-SEND-015 | UI | sanity | M | H | Automate now | `@mutating` (attempt only); "Insufficient funds. Available balance: $4,250.00." in open dialog; balance unchanged (state check). Question 6 open. |
| SB-9-SEND-021 | UI | sanity | M | H | Automate now | `@mutating`; savings 12800 -> 12700, checking unchanged, transaction on savings account (state check). |
| SB-9-SEND-023 | UI | sanity | M | H | Automate now | `@security`, `@mutating`; literal note text, no `b`/`img` rendered on review and confirmation. Non-executing payload. |
| SB-9-SEND-024 | UI | sanity | S | H | Automate now | `@security`; start with empty storage state, expect `/bank/login` and no form. |
| SB-9-SEND-014 | UI | feature | S | L | Automate now | Negative amount; same message as SEND-013, kept because cost is S. |
| SB-9-SEND-016 | UI | feature | S | L | Automate now | Review Cancel closes dialog; balance unchanged (state check). |
| SB-9-SEND-017 | UI | feature | S | L | Automate now | Cancel goes to `/bank/dashboard`. Question 9 open. |
| SB-9-SEND-018 | UI | feature | S | L | Automate now | Only "Please select an account." shown on empty form. |
| SB-9-SEND-019 | UI | feature | M | M | Automate now | `@defect-check`, `test.fail`, `@mutating`; 500-character unbroken note must wrap and keep Confirm & Send in the viewport. Question 10. |
| SB-9-SEND-020 | UI | feature | S | H | Automate now | `@defect-check`, `test.fail`, `@mutating`; display "$10.01" vs stored 10.005 (state check). Money data integrity. Question 7. |
| SB-9-SEND-022 | UI | feature | S | L | Automate now | Add New Payee dialog fields and buttons; not submitted. Question 8. |
| SB-9-SEND-025 | UI | feature | S | M | Automate now | `@security`; payee account shown only as "****6789". |

## Counts

| Measure | Counts |
|---|---|
| Layer | UI 25 / API 0 |
| Suite | smoke 5 / sanity 12 / feature 8 |
| Cost | S 18 / M 7 / L 0 |
| Value | H 7 / M 13 / L 5 |
| Decision | Automate now 25 / Automate with data reset 0 / Explore first 0 / Isolated env only 0 / Drop 0 |

## Actions before automation

1. No scenarios were changed by a re-run; this is the first strategy for SB-9 (written after `qa-verify`).
2. Product owner answers needed for the four defect candidates before any is confirmed: questions 1 and 2 (selected account and payee show internal IDs), 7 (decimal amounts), 10 (long unbroken note). Until then they run as `@defect-check` with `test.fail(...)`.
3. SB-9-SEND-011 asserts the observed success branch of AC7; if the product owner chooses a block instead (question 3), it becomes a defect candidate.
4. SB-9-SEND-025: the full payee account number is in client state (`lastSendResult.payee.accountNumber`); the check is on rendered text only. Flag to the product owner if storing it unmasked in the browser is a concern.
5. The page class for Send Money does not exist yet (`e2e/pages/SendMoneyPage.ts`); locators are in `doc/jira-sb-9-app-mapping.md`.
