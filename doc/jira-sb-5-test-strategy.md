# Jira SB-5 - Test Strategy

- Source: doc/jira-sb-5-test-scenarios.md (26 scenarios, approved 2026-12-01), with doc/jira-sb-5-app-mapping.md for context
- Goal: maximum coverage, minimum cost, fast feedback
- Status: approved as written (approval "Approve, then verify" given by the user in a question dialog, 2026-12-01)
- Pyramid shape: UI 26, API 0. Everything SB-5 covers is rendered from browser-held state (`bank-app-v4`); the app mapping saw no request beyond `GET /api/auth/get-session`, which no criterion names. Numbers (net worth, unread count) are compared with the `appState` fixture (state check) instead of hard-coding them where the rule is a calculation.
- Ticket tag: every test carries `@SB-5`. Run with `npx playwright test --grep @SB-5`.
- Suite targets and runtimes (one worker, each check a few seconds):

| Suite | Count (automated now / later / dropped) | Estimated runtime | Target |
|---|---|---|---|
| smoke | 6 / 0 / 0 | under 1 minute | under 3 minutes |
| sanity | 12 / 0 / 0 (Dashboard module) | about 2 minutes | under 10 minutes |
| feature | 5 / 0 / 3 | under 1 minute | nightly or on demand |

## Principles applied

1. Smoke: one read-only check per acceptance criterion area that is P1: welcome (AC1), cards (AC2), net worth (AC3), quick actions present (AC4), sidebar (AC6), unread count (AC7). No mutation.
2. Push down: no API layer exists for these rules. Calculations use state checks: DASH-003 sums the account balances from `appState`; NOTIF-001 counts unread notifications from `appState`.
3. Keep UI thin: every test starts from the saved `standard_user` session on `/bank/dashboard` and checks one behavior. Navigation tests (QUICK-002 to -006) click one quick action and assert the URL and heading.
4. Do not automate the unknown: the 9 remaining `Verify` scenarios are `Explore first`, including the cheap security checks DASH-009 and DASH-010, because their outcome has not been observed (CLAUDE.md: `Verify` scenarios wait for `qa-verify`). All 9 were verified and moved to `Automate now` on 2026-12-01.
5. Merge overlaps:
   - DASH-008 duplicates SB-3-SEC-002 ("Opening the dashboard while signed out redirects to the login page"), already automated. Drop.
   - NOTIF-005 is covered by NOTIF-001: the seed has 4 notifications with 2 read, so asserting the badge equals the unread count from state already fails if read ones are counted. Drop.
6. Isolate destructive checks: none. DASH-005, DASH-006 and NOTIF-003 are `@mutating` but change only their own test context's browser state; no reset step is needed because each test context starts from the seed session.
7. NOTIF-002 sets every notification to read in its own context's state before reloading. It needs a state-writing helper on the project `BankStateApi` (project layer, allowed).
8. Time dependence: DASH-004 relies on the seed transactions (April to June 2026) not falling in the current month. The test asserts that precondition from `appState` first, so a calendar change shows as a precondition failure, not a false defect.

## Smoke suite

| ID | Why in smoke |
|---|---|
| SB-5-DASH-001 | AC1: welcome message with the user's name |
| SB-5-DASH-002 | AC2: the four summary cards render |
| SB-5-DASH-003 | AC3: net worth equals the sum of balances (data integrity) |
| SB-5-QUICK-001 | AC4: the five quick actions render |
| SB-5-NAV-001 | AC6: the ten sidebar options render |
| SB-5-NOTIF-001 | AC7: unread count shown and equal to state |

## Sanity suites (by module)

Dashboard (all SB-5 scenarios belong to the dashboard shell):

| ID | Decision |
|---|---|
| SB-5-QUICK-002 to SB-5-QUICK-006 | Automate now (AC5, one test per quick action) |
| SB-5-NOTIF-002 | Automate now (zero unread hides the badges) |
| SB-5-DASH-005, SB-5-DASH-006 | Automate now (monthly totals and net worth after money movement) |
| SB-5-DASH-007 | Automate now (overdraft net worth, other role) |
| SB-5-DASH-009 | Automate now (data isolation, other role) |
| SB-5-NAV-002 | Automate now (sidebar link targets) |
| SB-5-NOTIF-003 | Automate now (count after reading a notification) |

## Feature suite

| ID | Decision |
|---|---|
| SB-5-DASH-004 | Automate now (zero monthly totals, with state precondition) |
| SB-5-QUICK-007 | Automate now (browser back) |
| SB-5-DASH-010 | Automate now (markup in name rendered as text) |
| SB-5-NAV-003 | Automate now (sidebar on another page) |
| SB-5-NOTIF-004 | Automate now (many unread shows the full number; question 7 open) |
| SB-5-DASH-008 | Drop (duplicate of SB-3-SEC-002) |
| SB-5-DASH-011 | Drop (value L, cost L) |
| SB-5-NOTIF-005 | Drop (covered by SB-5-NOTIF-001) |

## Cost and value summary

| | Count |
|---|---|
| Layer UI / API | 26 / 0 |
| Suite smoke / sanity / feature | 6 / 12 / 8 |
| Cost S / M / L | 17 / 8 / 1 |
| Value H / M / L | 6 / 15 / 5 |
| Automate now / with data reset / Explore first / Isolated env only / Drop | 23 / 0 / 0 / 0 / 3 |

## Scenario decisions (full table)

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SB-5-DASH-001 | UI | smoke | S | M | Automate now | Heading "Welcome back, Alex" |
| SB-5-DASH-002 | UI | smoke | S | M | Automate now | Four cards by label and caption; only net worth has its own test IDs, the others filter `stat-card` by label |
| SB-5-DASH-003 | UI | smoke | S | H | Automate now | State check: card value equals the sum of `standard_user` balances (17,050.00) |
| SB-5-DASH-004 | UI | feature | S | L | Automate now | Precondition from state: no current-month transactions; "-$0.00" kept as observed, question 5 open |
| SB-5-DASH-005 | UI | sanity | M | H | Automate now | `@mutating` (own context only); pays City Electric Co. 50.00 through Bill Pay, then checks the four cards; net worth via state check |
| SB-5-DASH-006 | UI | sanity | M | H | Automate now | `@mutating` (own context only); transfers 100.00 Checking to Savings; net worth unchanged, Income/Expenses +/-100.00 as observed (question 4 open) |
| SB-5-DASH-007 | UI | sanity | M | H | Automate now | Signs in as `overdraft_user` from `EMPTY_STORAGE_STATE`; state check: card equals the sum of its balances (907.82) |
| SB-5-DASH-008 | UI | feature | S | H | Drop | Same check as SB-3-SEC-002, already automated |
| SB-5-DASH-009 | UI | sanity | M | H | Automate now | Signs in as `overdraft_user`; name "Casey" and "$907.82" shown, Alex and "$17,050.00" absent |
| SB-5-DASH-010 | UI | feature | M | M | Automate now | Writes the payload into the profile first name in own context state; asserts text and no `b` element |
| SB-5-DASH-011 | UI | feature | L | L | Drop | Timing-dependent loading state for `slow_user`; low value for this ticket |
| SB-5-QUICK-001 | UI | smoke | S | M | Automate now | Five quick actions in order |
| SB-5-QUICK-002 | UI | sanity | S | M | Automate now | `/bank/transfer`, heading "Transfer Money" |
| SB-5-QUICK-003 | UI | sanity | S | M | Automate now | `/bank/send-money`, heading "Send Money" |
| SB-5-QUICK-004 | UI | sanity | S | M | Automate now | `/bank/bill-pay`, heading "Pay a Bill" |
| SB-5-QUICK-005 | UI | sanity | S | M | Automate now | `/bank/apply-loan`, heading "Apply for a Loan" |
| SB-5-QUICK-006 | UI | sanity | S | M | Automate now | `/bank/transactions`, heading "Transactions" |
| SB-5-QUICK-007 | UI | feature | S | L | Automate now | Back from `/bank/transfer` returns to the dashboard |
| SB-5-NAV-001 | UI | smoke | S | M | Automate now | Ten links in two groups, in order |
| SB-5-NAV-002 | UI | sanity | S | M | Automate now | One test per link, or a loop over the ten links with headings from testData |
| SB-5-NAV-003 | UI | feature | S | L | Automate now | Opens `/bank/accounts` and checks the same ten options |
| SB-5-NOTIF-001 | UI | smoke | S | M | Automate now | State check: both badges equal the unread count (2) |
| SB-5-NOTIF-002 | UI | sanity | M | M | Automate now | Marks all read in own context state, reloads; badges absent (observed) |
| SB-5-NOTIF-003 | UI | sanity | M | M | Automate now | `@mutating` (own context only); "Mark read" on "Transfer Completed", both badges "1" |
| SB-5-NOTIF-004 | UI | feature | M | M | Automate now | Writes 12 unread into own context state; both badges "12" (question 7 open) |
| SB-5-NOTIF-005 | UI | feature | S | L | Drop | Covered by SB-5-NOTIF-001 (2 read of 4 in seed) |

## Actions before automation

Re-run 2026-12-01 after qa-verify (doc/jira-sb-5-verification-2026-12-01-2357.md, approved). Changed IDs, all `Explore first` to `Automate now`: SB-5-DASH-005, SB-5-DASH-006, SB-5-DASH-007, SB-5-DASH-009, SB-5-DASH-010, SB-5-NAV-002, SB-5-NAV-003, SB-5-NOTIF-003, SB-5-NOTIF-004. Layer, suite, cost and value unchanged. No re-layer notes.

1. Done: `qa-verify` for the 9 `Explore first` scenarios: SB-5-DASH-005, -006, -007, -009, -010, SB-5-NAV-002, -003, SB-5-NOTIF-003, -004. Then re-run this skill for the changed IDs.
2. The 14 `Automate now` scenarios can be generated before verification; `qa-generate-test` adds the dashboard locators (stat cards, quick actions, sidebar, notification badges) to `DashboardPage` and a sidebar/top-bar component, and readers for accounts and notifications to `BankStateApi`.
3. Open product-owner questions 3, 4, 5, 6 and 7 affect DASH-002, DASH-004, DASH-005, DASH-006, DASH-007 and NOTIF-004. If an answer differs from the observed behavior, the affected scenario becomes a `@defect-check`.
