# SecureBank - Test Strategy (SB-10: Search and Filter Transactions)

- Source: doc/jira-sb-10-test-scenarios.md
- Goal: maximum coverage, minimum cost, fast feedback
- Shape: all 5 scenarios are UI checks; no API layer (every filter is client-side, per the app mapping).

| Suite | Scenarios | Estimated runtime |
|---|---|---|
| smoke | 2 (SB-10-TXN-002, SB-10-TXN-003) | under 1 minute |
| sanity | 1 (SB-10-TXN-001) | under 1 minute |
| feature | 2 (SB-10-TXN-004, SB-10-TXN-005) | under 1 minute |

## Principles applied

- **No API layer.** The app mapping recorded no request for any filter or search. The rules say such checks are UI or state checks, so all five are UI checks.
- **Read-only checks.** Filters change only the view. None of the five mutates data, so no reset step is needed beyond the seed session.
- **Smoke takes the two P1 checks that are cheapest to read.** SB-10-TXN-002 (account filter) and SB-10-TXN-003 (type filter) are P1, read the row count and amounts, and cover the module's two dropdown-style controls.
- **SB-10-TXN-001 (search, P1) goes to sanity, not smoke.** It also covers a P1 behavior, but smoke is kept to two checks for this ticket. Move it to smoke if the team wants every P1 there.
- **No merges or drops.** Each scenario checks a different behavior.

## Smoke suite

- SB-10-TXN-002: the account filter is the most basic way to narrow the list. P1, single read.
- SB-10-TXN-003: the type filter is the other P1 control. P1, two reads.

## Scenario decisions

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-10-TXN-002 | UI | smoke | S | M | Automate now | P1, observed (Ready). Read-only. |
| SB-10-TXN-003 | UI | smoke | S | M | Automate now | P1, observed (Ready). Read-only. |
| SB-10-TXN-001 | UI | sanity | S | M | Automate now | P1, observed (Ready). Kept out of smoke to keep smoke at two checks. |
| SB-10-TXN-004 | UI | feature | S | M | Automate now | P2, observed (Ready). Combined three filters. |
| SB-10-TXN-005 | UI | feature | S | M | Automate now | P2, observed (Ready). Wording is observed, not quoted from the ticket; re-check when the product owner answers question 1. |

## Counts

| Dimension | Values |
|---|---|
| Layer | UI 5, API 0 |
| Suite | smoke 2, sanity 1, feature 2 |
| Cost | S 5, M 0, L 0 |
| Value | H 0, M 5, L 0 |
| Decision | Automate now 5, Automate with data reset 0, Explore first 0, Isolated env only 0, Drop 0 |

Totals: 5 scenarios, each counted once in each dimension.

## Actions before automation

1. **Coverage gap, AC7 (clear search and reset filters).** No scenario covers it. It was left out by the five-scenario cap in `qa-scenarios`. Add a scenario in a new `qa-scenarios` run, then re-run this skill for it. The strategy does not add scenarios.
2. **No `[SEC]` scenario.** The search field is an input. A non-executing payload check (rendered as text, no dialog) should be added in the same new run.
3. **Open product-owner questions** (in the scenarios file). Answers can change expected results: question 1 (no-results wording, affects SB-10-TXN-005), question 2 (search matching rules, affects SB-10-TXN-001), question 4 (update timing, affects the dynamic-results check in SB-10-TXN-001). Do not automate those expectations as fixed until the answers arrive, or accept them as observed for now and record that decision.
4. **Ready from observation, not from the ticket.** All five scenarios are `Ready` because the mapping observed the behavior, not because the ticket quotes the wording. Only SB-10-TXN-005's message text is a guess-risk if the product owner wants different wording.
5. **Pagination and sorting while filtered** are not in any scenario. Out of scope for this ticket; add them only if the team wants them.
