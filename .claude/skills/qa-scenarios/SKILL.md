---
name: qa-scenarios
description: Turn a qa-explore exploration report (doc/<project>-exploration.md) into a structured set of test scenarios covering positive, negative, edge, API and security cases, with legend tags in every title. Use after qa-explore, or when asked to write test scenarios for an app that has an exploration report.
---

# qa-scenarios

Write test scenarios the way a Senior Test Engineer would: traceable to observed behavior, risk-based, and easy for a human reviewer to scan.

## Inputs

- Exploration report: `doc/<project>-exploration.md`. Read it fully before writing anything.
- If the report is missing, stop and ask for `qa-explore` to be run first.

## Output

`doc/<project>-test-scenarios.md`, where `<project>` matches the exploration report's name.

## Legend (required in every scenario title)

Each title starts with exactly one type tag:

| Tag | Meaning |
|---|---|
| `[POS]` | Positive: valid input, expected success path |
| `[NEG]` | Negative: invalid input, failure handling, rejected actions |
| `[EDGE]` | Edge: boundaries, empty or extreme values, unusual state, timing |
| `[API]` | API: request/response contract, status codes, data integrity at the service layer |
| `[SEC]` | Security: authentication, authorization, injection, data exposure, session handling |

Priority legend:

| Priority | Meaning |
|---|---|
| `P1` | Critical. Smoke suite. Blocks release if failing. |
| `P2` | Important. Regression suite. |
| `P3` | Extended. Run in full regression or on demand. |

Status legend (in the Status column):

| Status | Meaning |
|---|---|
| `Ready` | Expected result is backed by an observed behavior in the exploration report |
| `Verify` | Expected result is not yet observed. Confirm during exploration before automating |
| `Defect candidate` | The exploration report shows a behavior that conflicts with what the app implies |

## Procedure

1. **Read the whole exploration report.** Build a list of pages, fields, actions, validations, data values, observations, and unverified items.
2. **Map each module** (Login, Roles, Dashboard, Accounts, Transfer, Send Money, Bill Pay, Transactions, Apply for a Loan, Notifications, Profile, Session, API, Security). Use one ID prefix per module, for example `LOGIN-001`.
3. **Derive scenarios per module** across all five tag types. Do not stop at happy paths. For each field, ask: what is the empty value, the boundary, the invalid format, and the exploit payload?
4. **Anchor expected results to the report.**
   - If the report observed the behavior, quote the exact message or value and set Status to `Ready`.
   - If it did not, write what the expectation should be and set Status to `Verify`. Do not present an unobserved message as fact.
   - If the report shows a conflict, set Status to `Defect candidate` and say what conflicts.
5. **Use observed data.** Reuse the exact values from the report, such as balances, row counts, and reference numbers.
6. **Keep scenarios at behavior level.** One behavior per scenario. Steps are brief. Put a precondition and test data in each scenario, not inline.
7. **Review before writing.** Remove duplicates, check every ID is unique, check every tag is present, and check that each module has at least one `[POS]`, one `[NEG]`, and one `[SEC]` where the module accepts input.
8. **Flag destructive scenarios.** Anything that changes shared seed data, such as "Reset All My Data", must be marked to run only in an isolated environment.

## Security and API rules

- Test security for the app's own behavior: input handling, session handling, authorization, error disclosure, and exposure of sensitive data. Use non-executing payloads and assert the rendered text or the response, not a browser dialog. Do not trigger `alert()`-style dialogs during browser runs.
- API scenarios must be stated as contracts. If the exploration report does not capture endpoint names or request bodies, say so in the scenario and use the operation name, such as "submit transfer". Do not invent paths or payloads.
- Do not use real credentials. Use only test credentials published by the app or supplied by the user.

## Document structure

```markdown
# <Project> - Test Scenarios

- Source: doc/<project>-exploration.md
- Legend: tag, priority, status
- Summary counts by tag and priority

## Legend
## Preconditions and test data
## <Module>
| ID | Priority | Status | Title | Expected result |
## API
## Security
## Scenario coverage check
```

Each scenario title begins with its tag, for example `[NEG] Sign in with wrong password shows incorrect-credentials banner`.

## Rules

- Every scenario traces to something in the exploration report: a page, field, flow, data value, or observation.
- Write expected results as observable outcomes: a message, a URL, a value, a status code, or a state.
- No automation code. No selectors. That belongs to the automation stage.
- Keep it reviewable: a human should be able to scan the IDs, tags, and statuses in under a minute.
