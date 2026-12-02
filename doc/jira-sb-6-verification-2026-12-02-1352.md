# Jira SB-6 - Verification Report

- Generated: 2026-12-02 13:52 Asia/Kolkata
- Scenarios file: `doc/jira-sb-6-test-scenarios.md`
- Browser: playwright-test MCP server from the seed test (`seed/seed.spec.ts`, project `seed`)
- Result: confirmed 1, corrected 0, defect candidates 0, re-layer 0, not observable 1, skipped 0

## Proposed changes

| ID | Before | Outcome | Proposed status | Proposed expected result |
|---|---|---|---|---|
| SB-6-DASH-007 | Verify | Not observable here | Verify | With no transactions, display exactly `No transaction found`. The true empty-ledger state was not exercised; it would require resetting the shared seed data. |
| SB-6-DASH-008 | Verify | Confirmed | Ready | Opening `/bank/dashboard` while signed out redirects to `/bank/login`, displays "Sign in to your account", and shows no transaction rows. |

## Evidence

### SB-6-DASH-007

- Steps run: Kept the seeded transaction state intact. Did not reset or delete transactions to force an empty ledger.
- Observed text: The user-specified `No transaction found` was not observable in a true empty-ledger state. A non-destructive unmatched search on `/bank/transactions` in the mapping check displayed "No transactions match your filters.", which is a filtered zero-result message, not the requested empty-ledger behavior.
- URL: `/bank/transactions` for filtered zero results; empty-ledger route state not reached.
- Network: No transaction API request was observed; data is browser-held.
- Console: no errors during this verification.

### SB-6-DASH-008

- Steps run: Clicked Logout from the signed-in seed session, then navigated directly to `/bank/dashboard`.
- Observed text: The app redirected to `/bank/login`, displayed "Sign in to your account", and rendered 0 `recent-txn-row` elements.
- URL: `/bank/login`.
- Network: `GET /api/auth/get-session` returned 200 during the initial seed setup; no transaction API request was observed.
- Console: no errors.

## Skipped

- None. SB-6-DASH-007 was attempted but classified `Not observable here`, not skipped.
