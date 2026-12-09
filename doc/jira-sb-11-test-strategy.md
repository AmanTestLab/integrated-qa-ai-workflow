# Jira SB-11 - Test Strategy

- Source: doc/jira-sb-11-test-scenarios.md (ticket SB-11, "View, Sort, Paginate and Export Transactions")
- Goal: maximum coverage, minimum cost, fast feedback
- Ticket tag for automation: `@SB-11`. Scenario IDs carry the prefix `SB-11-`.
- Pyramid shape: 0 API, 5 UI. No layer below UI applies: sort, paging and CSV export make no server request, so there is no contract to test at the API layer (see Principles).

| Suite | Scenarios | Estimated runtime |
|---|---:|---|
| smoke | 1 | under 15 seconds |
| sanity | 2 | under 1 minute |
| feature | 2 | under 2 minutes |

## Principles applied

- **No API layer.** The exploration of the transactions page showed that sort, pagination and CSV download are client-side. The only request is `GET /api/auth/get-session` on load, which the other scenarios already cover. So there are no `[API]` scenarios and nothing is pushed down.
- **Read-only.** All five scenarios read the transaction list and change only the table's client-side sort and page state. None needs a data reset, so no scenario is marked `Automate with data reset`.
- **Full-set assertions.** TXN-002, TXN-004 and TXN-005 need the 18 records. The spec may read them through the `appState` fixture (the `bank-app-v4` state, `accounts`/`transactions` for `standard_user`) and compare with the rendered rows. This is a state check, so the assertion does not depend on the table's pagination.
- **Smoke is one check.** The transactions module has one P1 check that proves the table renders with its default sort and page size (TXN-001). The sort and paging checks are P1 but belong to the module's sanity run, not to the release gate.
- **Open questions do not block automation.** The CSV format questions (scenarios file, questions 1 to 3, 8 and 11) affect exact CSV assertions only. The spec asserts the header row and the record count, which the ticket does not contradict. Exact date and amount formats wait for the product owner's answer.

## Smoke suite

- SB-11-TXN-001: the only smoke check. It proves the transactions page loads from the seed session with five columns, default date-descending order, 10 rows and "Showing 1–10 of 18". Read-only, one page load.

## Scenario decisions (full table, sorted by suite)

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-11-TXN-001 | UI | smoke | S | M | Automate now | Only smoke check for the module. Read-only, one page load. Covers AC1, AC2, AC4, AC7. |
| SB-11-TXN-002 | UI | sanity | M | M | Automate now | Four header clicks, each checked on page 1 and page 2. Covers AC3. Assert the full 18-record order through `appState` where the rendered order is compared. |
| SB-11-TXN-003 | UI | sanity | S | M | Automate now | Next and Previous with the page highlight and range text. Covers AC5, AC6, AC7. |
| SB-11-TXN-004 | UI | feature | M | M | Automate now | CSV download. Needs Playwright download handling and reading the saved file. Assert the header row and the 18 record count; exact date and amount formats wait for questions 1 to 3 (scenarios file). Covers AC8. |
| SB-11-TXN-005 | UI | feature | M | M | Automate now | Sort click from page 2 returns to page 1 (verified in this run). Pins the observed behavior, which the ticket does not require; question 5 is open. If the product owner rules it wrong, this becomes a defect check. |

## Counts

| Dimension | Count |
|---|---|
| Layer: API / UI | 0 / 5 |
| Suite: smoke / sanity / feature | 1 / 2 / 2 |
| Cost: S / M / L | 2 / 3 / 0 |
| Value: H / M / L | 0 / 5 / 0 |
| Decision: Automate now / Automate with data reset / Explore first / Isolated env only / Drop | 5 / 0 / 0 / 0 / 0 |
| Total | 5 |

## Actions before automation

1. **Product owner, question 5 (TXN-005):** confirm whether a sort click from page 2 should return to page 1. Until answered, the spec pins the observed behavior and says so in its comment.
2. **Product owner, questions 1 to 3 and 11 (TXN-004):** confirm the CSV date format, amount format and `ID` column, and the file name. Until answered, the spec asserts the header row and the record count only.
3. **Automation tag:** the spec file carries `@SB-11`, and each test carries one suite tag (`@smoke` on TXN-001, `@sanity` on TXN-002 and TXN-003, `@feature` on TXN-004 and TXN-005), plus `@SB-11`.
4. **Not in scope for this strategy:** the scenarios file's "Not covered" list (search box, account and type filters, Dashboard "Recent Transactions" table, empty state, reload persistence, narrow layout, keyboard use). These are outside the 5-scenario limit and need a new scenarios run before they can be automated.
