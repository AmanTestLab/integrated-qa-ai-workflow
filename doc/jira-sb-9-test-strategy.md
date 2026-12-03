# Jira SB-9 - Test Strategy

- Source: doc/jira-sb-9-test-scenarios.md (5 scenarios, approved 2026-12-03); verification doc/jira-sb-9-verification-2026-12-03-2243.md (nothing to verify)
- Goal: maximum coverage, minimum cost, fast feedback
- Ticket tag: `@SB-9`. Module tag: `@send-money`. Specs go in `e2e/tests/features/send-money/`.

| Layer | Smoke | Sanity | Feature | Total | Est. runtime |
|---|---|---|---|---|---|
| API | 0 | 0 | 0 | 0 | - |
| UI | 2 | 2 | 1 | 5 | about 30 s |

## Principles applied

- No API layer: every Send Money action is client-side only (doc/jira-sb-9-app-mapping.md, Network: only `GET /api/auth/get-session`). Balances, transactions and the send result are read through the `appState` fixture (state check), not scraped from the screen.
- Data reset: SB-9-SEND-003 debits Everyday Checking. Each test context starts from the saved seed session, so the reset is the fresh browser context; no cleanup step is needed. Tagged `@mutating`.
- Smoke without mutation: SB-9-SEND-002 stops at the review dialog and does not confirm, so it proves the critical path in smoke without changing data.
- Defect check: SB-9-SEND-005 is written with the ticket's expectation (names shown after selection), tagged `@defect-check` and wrapped in `test.fail(...)`.

## Smoke suite

- SB-9-SEND-001: page and form render; proves the module is reachable.
- SB-9-SEND-002: select account and payee, enter amount and note, review dialog shows the details; the critical path up to confirm, no data change.

## Scenario decisions (full table, sorted by suite)

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-9-SEND-001 | UI | smoke | S | M | Automate now | Visible labels, placeholders and buttons (AC1). |
| SB-9-SEND-002 | UI | smoke | M | H | Automate now | Option texts and review summary; no confirm, so no mutation (AC2-AC4). |
| SB-9-SEND-003 | UI | sanity | M | H | Automate with data reset | Money movement. Confirmation page text in UI; balances, transaction count and new debit via `appState` (state check). Fresh context is the reset. `@mutating` (AC7). |
| SB-9-SEND-004 | UI | sanity | S | M | Automate now | Two inline messages in `send-money-error`, no dialog, URL unchanged (AC5, AC6). |
| SB-9-SEND-005 | UI | feature | S | M | Automate now | Defect check: `@defect-check`, `test.fail(...)`; asserts the selected fields show "Everyday Checking" and "Rahul Sharma" (AC2, AC3). |

## Counts

- Layer: API 0, UI 5 (total 5)
- Suite: smoke 2, sanity 2, feature 1 (total 5)
- Cost: S 3, M 2 (total 5)
- Value: H 2, M 3, L 0 (total 5)
- Decision: Automate now 4, Automate with data reset 1, Explore first 0, Isolated env only 0, Drop 0 (total 5)

## Actions before automation

- None blocking. All 5 scenarios are `Ready` or `Defect candidate` with observed evidence.
- Add a `SendMoneyPage` page class (locators in doc/jira-sb-9-app-mapping.md) and Send Money readers to `BankStateApi` (transactions with description and type, `lastSendResult`) if needed.
- Open product-owner questions 1 to 3 affect SB-9-SEND-005 and SB-9-SEND-003; if the answers change the expected results, update those rows and re-run this skill.
