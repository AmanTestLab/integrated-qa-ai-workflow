# Jira SB-7 - Test Strategy

- Source: doc/jira-sb-7-test-scenarios.md (16 scenarios, all `Ready` after `qa-verify`, 2026-12-02)
- Goal: maximum coverage, minimum cost, fast feedback
- Ticket tag: `@SB-7`; module tag for the area: Bill Pay

| Layer | Scenarios | Suite | Scenarios | Est. runtime |
|---|---:|---|---:|---|
| API | 0 | smoke | 3 | about 1 min |
| UI | 16 | sanity | 4 | about 2 min |
| | | feature | 9 | about 4 min |

## Principles applied

- No API layer: the app makes no request for a bill payment (only `GET /api/auth/get-session` was seen), so every rule is checked in the UI. Where the outcome is a stored value (balance, net worth, memo), the test reads it through the `appState` fixture instead of scraping the screen: BILL-010, 014, 015.
- Smoke never mutates data: it stops at the review dialog (BILL-007). Scenarios that press Confirm Payment (BILL-006, 010, 014, 015, 016) are `Automate with data reset`: each test starts from the saved seed session, so no cleanup step is needed beyond using a fresh context. They carry `@mutating`.
- BILL-006 overlaps BILL-014 on the memo shown on the confirmation page. Kept because it also covers reviewing without a memo, which BILL-014 does not.
- BILL-004 (decimal 25.50) and BILL-013 (0.01) both read the review dialog but test different values; both kept.
- BILL-008 expects the three field messages observed on 2026-12-02 ("Please select an account.", "Please select a biller.", "Please enter a valid amount."). Q3 only asks whether they are intended.
- BILL-009 and BILL-011 assert the browser's native validation message on the amount and date inputs, not app text.
- BILL-014, 015 and 016 use a date after today. Tests compute it from the current date, never a fixed 2026-12-09.

## Smoke suite

- SB-7-BILL-001: account dropdown works; proves the page loads with the user's accounts.
- SB-7-BILL-002: biller search and select; the core input of the flow.
- SB-7-BILL-007: Review Payment opens the Confirm Bill Payment dialog; ends the critical path without changing data.

## Scenario decisions (sorted by suite)

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-7-BILL-001 | UI | smoke | S | M | Automate now | Reads the review dialog "From" value too; Q1 means the trigger text is not asserted. |
| SB-7-BILL-002 | UI | smoke | S | M | Automate now | Search "elec", expect only City Electric Co. |
| SB-7-BILL-007 | UI | smoke | M | M | Automate now | Stops at the dialog; no confirm. |
| SB-7-BILL-009 | UI | sanity | S | M | Automate now | Native validation message "Value must be greater than or equal to 0.01." for 0 and -5. |
| SB-7-BILL-010 | UI | sanity | M | H | Automate with data reset | Over-balance blocked at confirm; state check that the balance stays 4250. |
| SB-7-BILL-014 | UI | sanity | M | H | Automate with data reset | Future date shows "Payment Scheduled"; state check for `lastBillPayResult`. |
| SB-7-BILL-016 | UI | sanity | M | M | Automate with data reset | Memo `<b>x</b>` shown as text; targeted security check. |
| SB-7-BILL-003 | UI | feature | S | L | Automate now | Ten billers listed before searching. |
| SB-7-BILL-004 | UI | feature | M | M | Automate now | 25.50 shown in the dialog. |
| SB-7-BILL-005 | UI | feature | M | M | Automate now | Default date is today; a set date shows in the dialog. |
| SB-7-BILL-006 | UI | feature | M | M | Automate with data reset | Overlaps BILL-014 on the memo; also covers no memo. |
| SB-7-BILL-008 | UI | feature | S | M | Automate now | No dialog, URL unchanged, and the field message shown for each missing field. |
| SB-7-BILL-011 | UI | feature | S | M | Automate now | Native message "Value must be 02/12/2026 or later." depends on today's date; build the expected text from the current date. |
| SB-7-BILL-012 | UI | feature | S | L | Automate now | `No billers match "zzz".` |
| SB-7-BILL-013 | UI | feature | M | M | Automate now | Amount 0.01 in the dialog. |
| SB-7-BILL-015 | UI | feature | M | H | Automate with data reset | State check that the balance stays 4250 and net worth "$17,050.00" after a scheduled payment. |

## Counts

| By | Count |
|---|---|
| Layer | UI 16, API 0 |
| Suite | smoke 3, sanity 4, feature 9 (total 16) |
| Cost | S 7, M 9, L 0 (total 16) |
| Value | H 3, M 11, L 2 (total 16) |
| Decision | Automate now 11, Automate with data reset 5, Explore first 0, Isolated env only 0, Drop 0 (total 16) |

## Actions before automation

- No `Explore first` scenarios; all 16 are `Ready`.
- Open product-owner questions (Q1 to Q7 in the scenarios file) do not block automation. Tests assert only observed behavior; the From Account trigger text (Q1) is deliberately not asserted.
- BILL-011's expected text and the BILL-014/015/016 dates depend on today's date; the tests build them from the current date.
- The Bill Pay page class and test data may already exist from SB-5 (`BillPayPage`, `payToday`). `qa-generate-test` should extend them, not duplicate them.
