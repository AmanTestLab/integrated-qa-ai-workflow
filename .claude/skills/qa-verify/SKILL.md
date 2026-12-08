---
name: qa-verify
description: Confirm the expected results of Verify scenarios against the live app under test with the Playwright CLI browser (npx playwright cli), and record exact evidence (text, URL, network requests, console errors, client state). Proposes Ready, a corrected expected result, Defect candidate, or a layer change for each scenario, then updates the scenarios file after the user approves. Works for the app-level scenarios or a Jira ticket's scenarios. Use after qa-strategy marks scenarios Explore first, before qa-generate-test, or when asked to verify, confirm or observe scenarios.
---

# qa-verify

Project settings come from `qa-project.env` at the repository root. Read it before anything else (`python3 scripts/qa_config.py` prints it, with secrets masked). Names in capitals in this skill, such as `PROJECT_SLUG`, `BASE_URL` or `JIRA_PROJECT_KEY`, are its keys, and `<PROJECT_SLUG>` in a path means that key's value.

Turn `Verify` scenarios into scenarios that can be automated. Each one is run in the live app and its expected result is confirmed, corrected, or flagged. Nothing becomes `Ready` without being observed in this run.

## Inputs

The source is the app in `qa-project.env` (the default) or a Jira ticket key such as `ABC-123`. Below, `<source>` is `<PROJECT_SLUG>` or `jira-<key>`, with the key in lowercase.

1. Scenarios: `doc/<source>-test-scenarios.md`.
2. Strategy: `doc/<source>-test-strategy.md`, if it exists. It names the `Explore first` scenarios.
3. App facts: `doc/<PROJECT_SLUG>-exploration.md`, especially the Test data, Test IDs, Network and Client storage sections. For a Jira source, also read `doc/jira-<key>-context.md` for the ticket's values.
4. Test users: `e2e/testData/users.ts`, or the exploration report's Test data section. Use only published test users.

Optional: a module or a list of IDs to verify. Without one, verify every scenario selected below.

If the scenarios file is missing, stop and ask for `qa-scenarios` to be run first.

## Select the scenarios

Take every scenario whose Status is `Verify`. If a strategy exists, keep only those whose decision is `Explore first`. Skip these, and list each one with its reason:

- Decision `Isolated env only` (lockout, data reset, anything destructive to shared accounts).
- Behavior that cannot be observed in one browser session: server-side session expiry, cross-site requests, response headers, rate limiting over many attempts. Mark these `Not observable here`.

Group the selected scenarios by page, so each page is opened once for all its scenarios.

## Browser: Playwright CLI

Use the Playwright CLI, through Bash. It runs the same browser engine as the test suite, so there are no browser tools to load. Two scripts wrap it:

Read `.claude/skills/qa-browser/SKILL.md` first. Use the Playwright CLI (`npx playwright cli -s=qa <command>`, run from `e2e/`). It is the suite's own Playwright, at the suite's viewport, and it starts from the same saved session as the tests.

Open the browser once, before the first scenario: `open`, `state-load .auth/standard.json`, `goto` `BASE_URL` + `HOME_PATH`. If the session cannot load, run `npx playwright test --project=setup --retries=0` once; if that fails too, clear storage and sign in through the login page, and record it in the report.

To return the standard user (`STANDARD_USERNAME`) to the seed state between scenarios, use the reset in `qa-browser`: `localstorage-clear`, `sessionstorage-clear`, `state-load .auth/standard.json`, then `goto` the scenario's start page. For another role, clear storage (and `cookie-clear`) and sign in as that role through the login page.

If the browser cannot start at all, stop and say so. Do not fall back to guessing expected results.

| Need | Command |
|---|---|
| Page structure, element refs, exact visible text | `snapshot`, or `find "<text>"` |
| Act on an element | `click`, `fill`, `type`, `select`, `press` (a ref from the latest snapshot, or a `data-testid` selector) |
| Wait for a result | Actions wait for the page to settle; for a specific text, `run-code` with `waitFor()`. Never a fixed time. |
| Requests the action made | `requests --filter "<app API pattern>"` |
| JavaScript errors and warnings | `console warning` |
| Client state, test IDs, counts | `eval '<function>' --raw` |
| A dialog that opens | Record its message from the action's output, then `dialog-dismiss`. Never accept a destructive dialog. |
| Layout questions only | `screenshot` |

Useful `eval` functions:

- Read the app state's top-level shape (when `CLIENT_STATE_KEY` is set): `'() => Object.keys(JSON.parse(localStorage.getItem("<CLIENT_STATE_KEY>") || "{}"))'`.
- Count matches for a test ID: `'() => document.querySelectorAll("[data-testid=\"<id>\"]").length'`.

Follow the "Keep output small" rules in `qa-browser`: one `eval --raw` for the values a report needs instead of a new full-page snapshot, region snapshots or `find` after the first full snapshot per page, filtered `requests`, and do not open the snapshot files that actions link to.

## Procedure

For each page group:

1. **Start from the seed state.** For the standard user (`STANDARD_USERNAME`), reset to the seed state as described under Browser. For another role, clear storage and sign in as that role through the login page. This matches how each test starts.
2. **Run the scenario's steps** as written. Use the snapshot refs. Prefer elements that carry a `data-testid`.
3. **Observe** right after the action:
   - Visible result: the exact text from a fresh snapshot, and where it appears.
   - URL.
   - Values the scenario names (balances, counts, statuses).
   - Network: the requests made during the steps. Record method, path and status. Leave out headers and bodies that hold tokens or credentials.
   - Console: errors and warnings that appeared during the steps.
4. **Decide the outcome:**

| Outcome | When | Proposed change |
|---|---|---|
| `Confirmed` | Observed result matches the expected result | Status `Ready`, expected result quotes the observed text |
| `Corrected` | Expected result was a guess, and the observed behavior is reasonable but different (for example, different wording) | New expected result with the observed text, status `Ready`, flagged for human review |
| `Defect candidate` | Observed behavior clearly contradicts what the app implies or the ticket requires | Status `Defect candidate`, with what conflicts |
| `Re-layer` | An `[API]` scenario whose operation makes no server request | Note for `qa-strategy`: move to UI or state check, or drop |
| `Not observable here` | The result cannot be seen in one browser session | Stays `Verify`, with the reason |

For a Jira source, the ticket's requirement wins over the app's behavior. A mismatch with the ticket is a `Defect candidate`, not a `Corrected`.

5. **Close the browser** with `close` when all groups are done.

## Report

Write `doc/<source>-verification-YYYY-MM-DD-HHMM.md` (new file per run):

```markdown
# <Source> - Verification Report
- Generated: <date time>
- Scenarios file: doc/<source>-test-scenarios.md
- Browser: Playwright CLI from the saved seed session, or sign-in through the login page, and why
- Result: confirmed N, corrected N, defect candidates N, re-layer N, not observable N, skipped N

## Proposed changes
| ID | Before | Outcome | Proposed status | Proposed expected result |

## Evidence
### <ID>
- Steps run: <short list>
- Observed text: "<exact text>" at <location>
- URL: <url>
- Network: <method path status>, or "no requests"
- Console: <messages>, or "none"

## Skipped
| ID | Reason |
```

## Apply after approval

Show the Proposed changes table and wait for approval. In the `qa-e2e` agent, this is an approval stop. Then:

1. Edit only the approved rows in `doc/<source>-test-scenarios.md`: the Status cell and the Expected result cell. Do not change IDs, titles or other rows.
2. If a strategy already exists, tell the user, or the agent, to re-run `qa-strategy` for the changed IDs, so their decisions move from `Explore first` to `Automate now`, and `Re-layer` notes are applied. In the Jira pipeline `qa-verify` runs before `qa-strategy`, so there is no strategy yet and nothing to re-run.

## Rules

- Mark a scenario `Ready` only after observing its result in this run. Quote text exactly.
- One scenario at a time from the seed state. Do not carry state from one scenario into the next.
- Do not trigger dialogs on purpose. Use non-executing payloads for security checks and record the rendered text.
- Do not edit specs, page classes, test data or the strategy. This skill changes only the two cells above, and only after approval.
- Keep secrets out of the report: no tokens, passwords, or full account numbers.
