# Jira SB-9 - Test Strategy

- Source: doc/jira-sb-9-test-scenarios.md (5 scenarios, all `Ready` after doc/jira-sb-9-verification-2026-12-08-1837.md)
- Goal: maximum coverage, minimum cost, fast feedback
- Ticket tag: `@SB-9`; module tag: `@send-money`

| Suite | Scenarios | Layer | Est. runtime |
|---|---:|---|---|
| smoke | 1 | UI | under 15 s |
| sanity | 4 | UI (2 with state check) | under 1 min |
| feature | 0 | - | - |
| Total | 5 | UI 5, API 0 | about 1 min |

## Principles applied

- No API layer. Send Money is client-side only: the mapping and verification saw only `GET /api/auth/get-session` on page load. Every rule runs in the browser, so every scenario is a UI test.
- State checks. SEND-002 (balance and transaction after a full-balance send) and SEND-005 (stored note and transaction description) read the client state through the `appState` fixture (`BankStateApi`), instead of scraping other pages.
- Data mutation is per test. SEND-002 and SEND-005 change balances and transactions, but only in the test's own browser context, which starts from the saved seed session. No reset or cleanup step is needed, so they are `Automate now`, not `Automate with data reset`. They stay out of smoke.
- No merges or drops. Each scenario covers a different rule.
- Variable values. The reference number (`SND-YYYYMMDD-NNNN`) and the confirmation date change per run; assert the pattern and today's date, not fixed values.

## Smoke suite

- SB-9-SEND-001: the main Send Money journey up to the review: page loads, account and payee are selectable, and the review shows the entered details. It does not confirm, so nothing changes.

## Scenario decisions (full table, sorted by suite)

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-9-SEND-001 | UI | smoke | M | H | Automate now | Stops at the review dialog; also asserts balances unchanged (state check). Covers AC2, AC3, AC4. |
| SB-9-SEND-002 | UI | sanity | M | H | Automate now | Money movement; confirms a send. State check for balance 0 and the new debit transaction; reference number by pattern. Covers AC7. |
| SB-9-SEND-003 | UI | sanity | S | M | Automate now | Single click on an empty form; exact message quoted from the ticket. Covers AC5. |
| SB-9-SEND-004 | UI | sanity | S | M | Automate now | Exact message observed in the mapping. Covers AC6. |
| SB-9-SEND-005 | UI | sanity | M | M | Automate now | Targeted security check on the only free-text field; asserts rendered text and element counts, plus stored note (state check). Non-executing payload; no dialog. |

## Counts

| Measure | Values | Total |
|---|---|---:|
| Layer | UI 5, API 0 | 5 |
| Suite | smoke 1, sanity 4, feature 0 | 5 |
| Cost | S 2, M 3, L 0 | 5 |
| Value | H 2, M 3, L 0 | 5 |
| Decision | Automate now 5, Automate with data reset 0, Explore first 0, Isolated env only 0, Drop 0 | 5 |

## Actions before automation

- None blocking. All 5 scenarios are `Ready`.
- Open product-owner questions (in the scenarios file) do not change these 5 expected results. If question 3 (full-balance send) is answered with "block", SEND-002 becomes a defect check.
- Not covered by the 5-scenario limit, for a later ticket or scenario pass: AC1 labels and placeholders, amount validation (empty, 0, negative, over balance, three decimals), the raw-ID display after selection (questions 1 and 2), Add payee, the Cancel paths.
