# Scenario legend

Shared by every scenarios file (`doc/<PROJECT_SLUG>-test-scenarios.md`, `doc/jira-<key>-test-scenarios.md`). Scenarios files link here instead of copying these tables.

## Type tag (required in every scenario title)

Each title starts with exactly one type tag.

| Tag | Meaning |
|---|---|
| `[POS]` | Positive: valid input, expected success path |
| `[NEG]` | Negative: invalid input, failure handling, rejected actions |
| `[EDGE]` | Edge: boundaries, empty or extreme values, unusual state, timing |
| `[API]` | API: request/response contract, status codes, data integrity at the service layer |
| `[SEC]` | Security: authentication, authorization, injection, data exposure, session handling |

## Priority

| Priority | Meaning |
|---|---|
| `P1` | Critical. Smoke suite. Blocks release if failing. |
| `P2` | Important. Regression suite. |
| `P3` | Extended. Run in full regression or on demand. |

## Status (Status column)

| Status | Meaning |
|---|---|
| `Ready` | Expected result is backed by an observed behavior (exploration report, app mapping or a `qa-verify` run), or quoted exactly from the Jira ticket |
| `Verify` | Expected result is not yet observed. `qa-verify` confirms it before automation |
| `Defect candidate` | Observed behavior conflicts with what the app implies or the ticket requires |
