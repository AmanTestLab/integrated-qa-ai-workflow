# SecureBank - Test Strategy

- Source: `doc/securebank-test-scenarios.md` (165 scenarios)
- Goal: maximum coverage, minimum cost, fast feedback
- Pyramid shape: API layer at the base for most checks; UI layer at the top for a small number of journeys. Unit tests are out of scope (no source code explored).

## Principles applied

1. **Push checks down.** Business rules, validation, authorization and data integrity are tested at the API layer. The UI keeps only what the user sees: messages, navigation, rendering.
2. **Smoke is the release gate.** Twelve checks, one or more per critical module, no unnecessary data changes. Target runtime under 3 minutes.
3. **Sanity follows change.** Targeted checks for one module, run when that module changes. Target under 10 minutes per module.
4. **Feature is the full regression.** Everything else that is automatable. Runs nightly or on demand.
5. **Automate what is observed.** `Verify` items go to *Explore first*. Automating an unobserved expectation produces false failures.
6. **Isolate destructive checks.** Lockout, data reset, and anything that changes shared accounts never run against shared seed data.
7. **Merge overlaps.** Where two scenarios test the same rule, the cheaper one is kept and the other is dropped with the replacement ID.

## Smoke suite (23)

| ID | Layer | Why it is in smoke |
|---|---|---|
| LOGIN-001 | UI | Sign-in lands on the dashboard |
| LOGIN-002 | UI | Empty-submit validation is visible |
| LOGIN-003 | UI | Wrong-password rejection is visible |
| DASH-001 | UI | Dashboard renders after sign-in |
| DASH-002 | UI | Total balance is shown |
| ACC-001 | UI | Both accounts and their balances are shown |
| TXN-001 | UI | Transactions page renders with the expected count and order |
| SESS-001 | UI | Logout returns to login |
| API-001 | API | Valid credentials are accepted with a session |
| API-005 | API | Accounts data returned with a valid session |
| API-006 | API | Accounts data refused without a session |
| SEC-005 | API | SQL-style payload does not bypass sign-in |
| ACCT-001 | UI | My Accounts page renders heading and columns |
| ACCT-002 | UI | Seeded accounts show exact values |
| ADD-001 | UI | Add Account dialog opens with all fields |
| ADD-002 | UI | Empty save is rejected with the name message |
| ADD-003 | UI | Missing type is rejected |
| ADD-004 | UI | Unchecked terms is rejected |
| EDIT-001 | UI | Edit dialog is prefilled from the row |
| DEL-001 | UI | Delete asks for confirmation naming the account |
| ACCD-001 | UI | Account detail shows page 1 and the first row |
| ACCD-002 | UI | Unknown account ID shows the not-found state |
| API-019 | API | Session endpoint responds 200 with JSON |

Layer balance in smoke: 18 UI, 5 API. The 11 newest rows (ACCT, ADD, EDIT, DEL, ACCD, API-019) were restored on 2026-11-23 because tests already exist for them; re-check the 3-minute smoke target after the next full run. Smoke is kept to the minimum because each UI check adds browser time.

## Sanity suites (by module)

| Module | Sanity IDs |
|---|---|
| Login | LOGIN-009 |
| Dashboard | DASH-003, DASH-004, DASH-005 |
| Accounts | ACC-002, ACC-006 |
| Transfer | TRF-001, TRF-003 |
| Send Money | SND-001, SND-002 |
| Bill Pay | BILL-001, BILL-002 |
| Transactions | TXN-010 |
| Loan | LOAN-001, LOAN-002, ROLE-005 |
| Notifications | NOTIF-001 |
| Profile | PROF-001, PROF-006 |
| Session | SESS-002, SESS-003 |
| Security | SEC-001, SEC-002, SEC-004, SEC-007, SEC-012, SEC-016 |
| API | API-002, API-007, API-009, API-010, API-011 |

## Feature suite

All other automatable scenarios with `Automate now` or `Automate with data reset` decisions. Scenarios with `Explore first` move into this suite once their expected result is observed.

## Cost and value summary

| Dimension | Breakdown (total 165) |
|---|---|
| Layer | API 71, UI 94 |
| Suite | smoke 23, sanity 36, feature 106 |
| Cost | S 132, M 30, L 3 |
| Value | H 56, M 72, L 37 |
| Decision | Automate now 83, Automate with data reset 9, Explore first 48, Isolated env only 5, Drop 20 |

Cost is mostly small. The 23 smoke checks are all cost S, which is what keeps smoke under its runtime target. Of the 145 non-dropped scenarios, 48 are blocked on exploration. Those are the main cost driver before automation starts. Dropping 20 scenarios removes duplicated coverage without losing a rule, as each Drop names its replacement.

## Scenario decisions

Cost: **S** small, **M** medium, **L** large. Value: **H** high, **M** medium, **L** low. Decisions are defined in the strategy skill.

### LOGIN

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| LOGIN-001 | UI | smoke | S | H | Automate now | Covers the success landing; credential contract in API-001 |
| LOGIN-002 | UI | smoke | S | H | Automate now | Banner text is visible only in UI |
| LOGIN-003 | UI | smoke | S | H | Automate now | Banner text is visible only in UI; rule also in API-002 |
| LOGIN-004 | API | feature | S | H | Explore first | Merge into API-003 once the unknown-user response is observed |
| LOGIN-005 | UI | feature | S | M | Explore first | Password-empty message not observed |
| LOGIN-006 | UI | feature | S | M | Drop | Merged into LOGIN-002 as a second data row |
| LOGIN-007 | API | feature | S | M | Automate now | Username case rule; cheap at API layer |
| LOGIN-008 | API | feature | S | M | Automate now | Password case rule; cheap at API layer |
| LOGIN-009 | UI | sanity | S | H | Automate now | Defect check: stale banner |
| LOGIN-010 | API | feature | S | L | Explore first | Whitespace rule not observed |
| LOGIN-011 | UI | feature | S | L | Automate now | Enter-key submit |
| LOGIN-012 | UI | feature | L | L | Drop | Depends on layout shift; flaky; role-based locators used elsewhere |
| LOGIN-013 | UI | feature | S | L | Automate now | Show/hide toggle |
| LOGIN-014 | UI | feature | S | L | Explore first | Remember-me persistence not observed |
| LOGIN-015 | UI | feature | S | L | Automate now | Link target check |

### ROLE

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| ROLE-001 | API | feature | S | M | Explore first | Locked-account response shape unknown |
| ROLE-002 | API | feature | S | M | Explore first | Sign-in result for frozen user unknown; transfer block in API-013 |
| ROLE-003 | UI | feature | M | L | Explore first | Data-dependent display |
| ROLE-004 | UI | feature | M | M | Explore first | Timing-dependent; needs a generous wait |
| ROLE-005 | API | sanity | S | H | Automate now | Loan total mismatch detection; LOAN-011 merged here |
| ROLE-006 | UI | feature | M | L | Explore first | Admin view undefined |

### DASH

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| DASH-001 | UI | smoke | S | H | Automate now | Landing render |
| DASH-002 | UI | smoke | S | H | Automate now | Visible total; data logic in API-005 |
| DASH-003 | UI | sanity | S | M | Automate now | Newest five rows |
| DASH-004 | UI | sanity | S | H | Automate now | Defect check: summary cards show $0 |
| DASH-005 | UI | sanity | M | M | Automate now | Five navigation checks; multi-step |
| DASH-006 | UI | feature | S | L | Drop | "View all" duplicates the DASH-005 pattern; low value |
| DASH-007 | UI | feature | S | L | Explore first | Theme persistence not observed |
| DASH-008 | UI | feature | M | L | Isolated env only | Needs an account with no transactions |

### ACC

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| ACC-001 | UI | smoke | S | H | Automate now | Accounts render with values |
| ACC-002 | UI | sanity | S | M | Automate now | Cross-page total consistency |
| ACC-003 | UI | feature | M | M | Explore first | View destination unknown |
| ACC-004 | UI | feature | M | M | Explore first | Add-account flow unknown; mutates data |
| ACC-005 | UI | feature | S | M | Explore first | Add-account validation unknown |
| ACC-006 | API | sanity | S | M | Automate now | Masking checked on the accounts response (API-005) |

### ACCT

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| ACCT-001 | UI | smoke | S | M | Automate now | Heading and columns. Read-only. |
| ACCT-002 | UI | smoke | S | H | Automate now | Exact seed values for standard_user. Overlaps ACC-001. |

### ADD

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| ADD-001 | UI | smoke | S | M | Automate now | Dialog opens with all fields. Cancel only, no mutation. |
| ADD-002 | UI | smoke | S | H | Automate now | Empty save message. Validation blocks the save. |
| ADD-003 | UI | smoke | S | H | Automate now | Type message. Validation blocks the save. |
| ADD-004 | UI | smoke | S | H | Automate now | Terms message. Click the label, not the hidden input. |

### EDIT

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| EDIT-001 | UI | smoke | S | M | Automate now | Prefill observed. Cancel only, no mutation. |

### DEL

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| DEL-001 | UI | smoke | S | M | Automate now | Confirmation text observed. Opens and closes the dialog only. |

### ACCD

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| ACCD-001 | UI | smoke | S | H | Automate now | Page 1 total and first row. Read-only. |
| ACCD-002 | UI | smoke | S | M | Automate now | Not-found state. Read-only. |

### TRF

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| TRF-001 | UI | sanity | M | H | Automate with data reset | One UI journey for money movement; reset balances after run |
| TRF-002 | UI | feature | S | M | Automate now | Required-field messages are visible only in UI |
| TRF-003 | API | sanity | S | H | Automate now | Same-account rule; same as API-011 |
| TRF-004 | API | feature | S | M | Drop | Covered by API-012 (zero and negative amounts) |
| TRF-005 | API | feature | S | M | Drop | Covered by API-012 (zero and negative amounts) |
| TRF-006 | API | sanity | S | H | Drop | Duplicate of API-010 |
| TRF-007 | API | feature | S | M | Automate now | Boundary: amount equals balance |
| TRF-008 | API | feature | S | M | Explore first | Decimal precision rule not observed |
| TRF-009 | API | feature | S | L | Automate now | Overflow guard |
| TRF-010 | UI | feature | S | L | Automate now | Browser number input behavior |
| TRF-011 | UI | feature | S | L | Automate now | Optional memo |
| TRF-012 | API | feature | S | L | Explore first | Memo max length unknown |
| TRF-013 | UI | feature | M | M | Explore first | Date picker unexplored |
| TRF-014 | API | feature | S | M | Explore first | Past-date rule unknown |
| TRF-015 | API | sanity | S | H | Drop | Same rule as API-013 (frozen account); keep one |
| TRF-016 | UI | feature | M | M | Automate with data reset | Cross-module effect; balance rule is in API-009 |
| TRF-017 | UI | feature | M | M | Explore first | Double-submit behavior not observed |
| TRF-018 | UI | feature | S | L | Drop | Cancel is low value |

### SND

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SND-001 | UI | sanity | M | H | Explore first | Payee list unknown; money movement |
| SND-002 | UI | sanity | S | H | Automate now | Required payee |
| SND-003 | API | feature | S | M | Explore first | Amount message not observed |
| SND-004 | UI | feature | M | M | Explore first | Add-payee mutates data |
| SND-005 | UI | feature | S | M | Explore first | Add-payee validation unknown |
| SND-006 | UI | feature | S | L | Drop | Optional note; same pattern as TRF-011 |
| SND-007 | UI | feature | S | L | Drop | Max length; same pattern as TRF-012 |

### BILL

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| BILL-001 | UI | sanity | M | H | Explore first | Biller list unknown |
| BILL-002 | UI | sanity | S | H | Automate now | Required biller |
| BILL-003 | UI | feature | M | H | Explore first | Scheduled-payment behavior unknown; money movement |
| BILL-004 | API | feature | S | M | Explore first | Past-date rule unknown |
| BILL-005 | UI | feature | M | L | Drop | Boundary of BILL-004; low value |
| BILL-006 | API | feature | S | M | Explore first | Zero and negative amount message unknown |
| BILL-007 | UI | feature | M | M | Explore first | Add-biller mutates data |
| BILL-008 | API | feature | S | L | Drop | Precision covered by TRF-008 pattern |

### TXN

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| TXN-001 | UI | smoke | S | M | Automate now | Page 1 count and order; data in API-007 |
| TXN-002 | API | sanity | S | M | Drop | Covered by API-007 (pages 1 and 2) |
| TXN-003 | UI | feature | S | L | Automate now | Previous control on page 1 |
| TXN-004 | UI | feature | S | M | Automate now | Account filter |
| TXN-005 | UI | feature | S | M | Automate now | Credits filter |
| TXN-006 | UI | feature | S | M | Automate now | Debits filter |
| TXN-007 | UI | feature | S | M | Automate now | Search returns the known row |
| TXN-008 | UI | feature | S | L | Drop | Case-insensitive search; covered by TXN-007 |
| TXN-009 | UI | feature | S | M | Automate now | Empty-state for no match |
| TXN-010 | UI | sanity | S | H | Automate now | Injection-safe search (security) |
| TXN-011 | UI | feature | S | L | Explore first | Sort expected result not verified |
| TXN-012 | UI | feature | M | M | Explore first | Download handling in the browser |
| TXN-013 | API | feature | S | H | Explore first | Cross-account integrity; defect candidate; needs page 2 data |

### LOAN

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| LOAN-001 | UI | sanity | S | M | Automate now | Page 1 summary; data in API-015 |
| LOAN-002 | API | sanity | S | H | Automate now | Defect check: total rule |
| LOAN-003 | API | feature | S | M | Automate now | Status values; included in API-015 |
| LOAN-004 | API | feature | S | M | Automate now | Type filter |
| LOAN-005 | API | feature | S | M | Explore first | Date-range semantics unknown |
| LOAN-006 | API | feature | S | L | Explore first | Invalid range behavior unknown |
| LOAN-007 | UI | feature | S | L | Drop | Reset is a UI convenience; low value |
| LOAN-008 | API | feature | M | H | Explore first | Apply mutates data; form rules unknown |
| LOAN-009 | API | feature | S | M | Explore first | Form rules unknown |
| LOAN-010 | UI | feature | S | L | Drop | Closed-loan UI state is low value |
| LOAN-011 | API | sanity | S | H | Drop | Same rule as ROLE-005; keep one |

### NOTIF

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| NOTIF-001 | UI | sanity | S | M | Automate now | Badge equals list count |
| NOTIF-002 | UI | feature | S | M | Automate with data reset | Mark-read mutates state |
| NOTIF-003 | UI | feature | S | M | Automate with data reset | Mark-all-read mutates state |
| NOTIF-004 | UI | feature | S | L | Drop | Static content; covered by NOTIF-001 |
| NOTIF-005 | UI | feature | S | H | Automate now | Defect check: alert vs. balance |
| NOTIF-006 | UI | feature | S | L | Drop | Overlaps transaction matching; low value |

### PROF

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| PROF-001 | UI | sanity | S | M | Automate now | Display of stored values |
| PROF-002 | UI | feature | M | M | Explore first | Edit flow unknown |
| PROF-003 | API | feature | S | M | Explore first | Email rule unknown |
| PROF-004 | API | feature | S | M | Explore first | Phone rule unknown |
| PROF-005 | API | feature | M | H | Automate with data reset | Changes the password; restore it after the run |
| PROF-006 | API | sanity | S | H | Automate now | Wrong current password is refused; no change |
| PROF-007 | UI | feature | S | M | Automate now | Client-side mismatch message |
| PROF-008 | API | feature | S | M | Explore first | Policy unknown |
| PROF-009 | API | feature | S | M | Explore first | Policy boundaries unknown |
| PROF-010 | UI | feature | S | L | Automate now | Label text |
| PROF-011 | UI | feature | M | H | Isolated env only | Destructive confirmation |
| PROF-012 | API | feature | M | M | Isolated env only | Resets seed data |

### SESS

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SESS-001 | UI | smoke | S | H | Automate now | Logout is core |
| SESS-002 | UI | sanity | M | H | Automate now | Back-button after logout; auth change check |
| SESS-003 | UI | sanity | M | H | Automate now | Ten route checks; auth change check |
| SESS-004 | UI | feature | S | L | Automate now | Active nav state |
| SESS-005 | UI | feature | L | H | Explore first | Timeout requires long waits; timeout unknown |
| SESS-006 | UI | feature | L | L | Drop | Multi-tab checks are flaky |
| SESS-007 | UI | feature | S | L | Automate now | Not-found page |

### API

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| API-001 | API | smoke | S | H | Automate now | Authentication contract |
| API-002 | API | sanity | S | H | Automate now | Failure contract |
| API-003 | API | feature | S | H | Explore first | Unknown-user response unobserved; also SEC-001 |
| API-004 | API | feature | S | M | Explore first | Validation shape unknown |
| API-005 | API | smoke | S | H | Automate now | Accounts data and masking |
| API-006 | API | smoke | S | H | Automate now | Authorization on accounts |
| API-007 | API | sanity | S | M | Automate now | Paging for pages 1 and 2; covers TXN-002 |
| API-008 | API | feature | S | M | Explore first | Invalid paging behavior unknown |
| API-009 | API | sanity | M | H | Automate with data reset | Money movement; balances change |
| API-010 | API | sanity | S | H | Automate now | Insufficient funds; no change expected |
| API-011 | API | sanity | S | H | Automate now | Same-account rule |
| API-012 | API | feature | S | M | Automate now | Zero, negative and non-numeric amounts; covers TRF-004 and TRF-005 |
| API-013 | API | feature | S | H | Explore first | Expected status for frozen account unknown |
| API-014 | API | feature | S | M | Automate now | Decimal precision contract |
| API-015 | API | feature | S | M | Automate now | Loan data matches UI |
| API-016 | API | feature | S | L | Automate with data reset | Idempotency writes to state |
| API-017 | API | feature | S | M | Explore first | Error shape not observed |
| API-018 | API | feature | M | M | Explore first | Timing threshold undefined; flaky risk |
| API-019 | API | smoke | S | M | Automate now | Session endpoint status and content type; the only endpoint observed |

### SEC

| ID | Layer | Suite | Cost | Value | Decision | Note |
|---|---|---|---|---|---|---|
| SEC-001 | UI | sanity | S | H | Automate now | Same banner for wrong password; unknown-user case via API-003 |
| SEC-002 | API | sanity | S | H | Automate now | Credentials not in URL; POST used |
| SEC-003 | API | feature | M | H | Isolated env only | Lockout can lock shared accounts |
| SEC-004 | UI | sanity | S | H | Automate now | Script payload rendered as text |
| SEC-005 | API | smoke | S | H | Automate now | SQL-style bypass attempt |
| SEC-006 | UI | feature | S | H | Automate with data reset | Stored payload in memo creates a transaction |
| SEC-007 | API | sanity | M | H | Explore first | Needs a second user's data |
| SEC-008 | API | feature | S | M | Automate now | Cookie attributes via response headers |
| SEC-009 | API | feature | S | M | Automate now | Server-side current-password check; bypasses UI |
| SEC-010 | UI | feature | S | M | Explore first | Needs storage and source inspection tooling |
| SEC-011 | API | feature | S | L | Automate now | Anti-framing headers |
| SEC-012 | UI | sanity | S | H | Automate now | Defect check: test credentials exposed on login |
| SEC-013 | API | feature | M | H | Isolated env only | Resets seed data |
| SEC-014 | API | feature | S | L | Automate now | Logout invalidates session |
| SEC-015 | API | feature | S | L | Automate now | Oversized input handling |
| SEC-016 | API | sanity | S | H | Automate now | Server-side transfer validation |
| SEC-017 | API | feature | S | M | Automate now | Server-side send and bill validation |
| SEC-018 | API | feature | S | L | Automate now | Server-side loan validation |
| SEC-019 | UI | feature | S | M | Automate with data reset | Stored payload in profile name |

## Actions before automation

1. **Explore the Verify items** flagged *Explore first* (48 scenarios). Priority: the sign-in and API error shapes, the review steps, the add-payee and add-biller flows, and the frozen and locked roles.
2. **Capture network traffic** during exploration. Without endpoint names, the API rows cannot be automated. `qa-explore` does not capture it yet.
3. **Set up a data-reset step** before the transfer, notification, profile, and security-memo scenarios that change state.
4. **Create an isolated environment** for the scenarios marked *Isolated env only* (lockout, reset, cross-site reset). Keep them out of smoke, sanity and nightly runs against shared data.
5. **Resolve the defect candidates** first: LOGIN-009, DASH-004, NOTIF-005, LOAN-002, TXN-013, SEC-012. Each defect check either confirms a bug or retires a scenario.
6. **Confirm the drops** with the team. Each `Drop` names the scenario that keeps its coverage.
