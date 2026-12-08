# SecureBank - Test Scenarios (SB-10: Search and Filter Transactions)

- Source: doc/jira-sb-10-context.md, doc/jira-sb-10-app-mapping.md
- Legend: .claude/skills/qa-scenarios/legend.md
- Scope: 5 scenarios (cap for this run). Acceptance criteria AC1 to AC7 are mapped in the coverage check.
- Summary counts: by tag: POS 3, NEG 1, EDGE 0, API 0, SEC 0. By priority: P1 3, P2 2, P3 0. By status: Ready 5, Verify 0, Defect candidate 0.

## Preconditions and test data

- Signed in as the standard user from the saved seed session (`.auth/standard.json`), starting at `/bank/transactions`.
- Accounts: "All accounts" (default), "Everyday Checking", "High-Yield Savings".
- Type filter: "All" (default), "Credits", "Debits".
- Seed data for Everyday Checking, as observed: 12 transactions in total (9 debits, 3 credits). Credits: "Direct Deposit — ACME Corp" (+$3,200.00), "Transfer from Savings" (+$500.00), "Freelance Payment — Design Work" (+$850.00). Debit description used for search: "Uber" (-$18.75, Jun 18, 2026).
- Reset between scenarios: reload the seed state and set the three filters back to their defaults.

## Transactions

| ID | Priority | Status | Title | Expected result |
|---|---|---|---|---|
| SB-10-TXN-001 | P1 | Ready | [POS] Search by description narrows the list to matching transactions | Precondition: Account "Everyday Checking", Type "Debits". Type "uber" in the search field without submitting. Expected: the list shows one row, "Jun 18, 2026 / Everyday Checking / Uber / Transport / -$18.75", and the count reads "Showing 1–1 of 1". Source: AC1, AC2. Observed in the app mapping. |
| SB-10-TXN-002 | P1 | Ready | [POS] Account dropdown shows only the chosen account's transactions | Precondition: defaults. Choose "Everyday Checking" in the Account dropdown. Expected: 12 rows, every row shows "Everyday Checking", and the count reads "Showing 1–10 of 12". Choosing "All accounts" again restores 18 rows ("Showing 1–10 of 18"). Source: AC3. Observed in the app mapping. |
| SB-10-TXN-003 | P1 | Ready | [POS] Type filter shows only credits, or only debits | Precondition: Account "Everyday Checking". Choose "Credits": expected 3 rows, all with positive amounts (+$3,200.00, +$500.00, +$850.00), count "Showing 1–3 of 3". Choose "Debits": expected 9 rows, all with negative amounts, count "Showing 1–9 of 9". Choose "All": expected the full list for the account. Source: AC4. Observed in the app mapping. |
| SB-10-TXN-004 | P2 | Ready | [POS] Account, type and search filters combine as an intersection | Precondition: Account "Everyday Checking", Type "Credits". Type "a" in the search field. Expected: 3 rows, "Direct Deposit — ACME Corp", "Transfer from Savings" and "Freelance Payment — Design Work", count "Showing 1–3 of 3". Source: AC5. Observed in the app mapping. |
| SB-10-TXN-005 | P2 | Ready | [NEG] No matching transactions shows the no-results message | Precondition: Account "Everyday Checking", Type "Debits". Type "zzzz-nomatch" in the search field. Expected: no rows; the table area shows "No transactions match your filters."; the count reads "No transactions". Source: AC6. Observed in the app mapping. The ticket does not quote the wording (see open questions). |

## API

No `[API]` scenarios. The app mapping recorded every filter as client-side only: no request is made when a filter or search changes. The only app request on the page is `GET /api/auth/get-session` at page load, which is not part of this ticket.

## Security

No `[SEC]` scenario in this run. The search field is the only input on the page. A `[SEC]` scenario for search input handling (non-executing payload, rendered as text) should be added in the next run, because the module accepts input.

## Scenario coverage check

| AC | Criterion (short) | Covered by | Note |
|---|---|---|---|
| AC1 | Search by description field | SB-10-TXN-001 | |
| AC2 | Results update dynamically | SB-10-TXN-001 | Observed with a single input event; per-keystroke timing not checked (open question 4). |
| AC3 | Account dropdown | SB-10-TXN-002 | |
| AC4 | Type: All, Credits, Debits | SB-10-TXN-003 | |
| AC5 | Filters work together | SB-10-TXN-004 | |
| AC6 | No-results message | SB-10-TXN-005 | Wording is observed, not quoted from the ticket. |
| AC7 | Clear search and reset filters | Not covered | Left out by the 5-scenario cap. Add a scenario in the next run. |

Gaps outside the acceptance criteria (not scenarios in this run): pagination with filters, sorting while filtered, "Download CSV" with filters, filter persistence after navigation, High-Yield Savings filtering, mobile and keyboard use, and a `[SEC]` input-handling scenario.

## Open questions for the product owner

These come from the app mapping. Each is open; none is answered by assumption.

1. (SB-10-TXN-005, AC6) Is "No transactions match your filters." the intended no-results message? The ticket says only "an appropriate" message.
2. (SB-10-TXN-001, AC1/AC2) Should search match any part of a description and ignore case, as observed? Should it also match account names, categories or amounts?
3. (AC7) Should there be a single "Reset filters" control? The page has none; reset is manual.
4. (AC2) Should results update on each keystroke, or after a short pause? The ticket does not say.
5. (AC5) When a filter changes on a later page, which page should show? Not checked.
6. (AC3) Should "All accounts" be the default on load? It is currently.
