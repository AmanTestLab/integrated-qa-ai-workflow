---
name: qa-verify
description: Confirm the expected results of Verify scenarios against the live app under test with the Playwright MCP browser, and record exact evidence (text, URL, network requests, console errors, client state). Proposes Ready, a corrected expected result, Defect candidate, or a layer change for each scenario, then updates the scenarios file after the user approves. Works for the app-level scenarios or a Jira ticket's scenarios. Use after qa-strategy marks scenarios Explore first, before qa-generate-test, or when asked to verify, confirm or observe scenarios.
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

## Browser

Prefer the `playwright-test` MCP server (the Playwright test agents' server). It opens the page by running the suite's seed test, so it starts from the same saved session, base URL and viewport as the tests. Use these configured Playwright MCP tools when they are available:

`mcp__playwright-test__planner_setup_page,mcp__playwright-test__browser_navigate,mcp__playwright-test__browser_snapshot,mcp__playwright-test__browser_click,mcp__playwright-test__browser_type,mcp__playwright-test__browser_select_option,mcp__playwright-test__browser_press_key,mcp__playwright-test__browser_wait_for,mcp__playwright-test__browser_network_requests,mcp__playwright-test__browser_console_messages,mcp__playwright-test__browser_evaluate,mcp__playwright-test__browser_handle_dialog,mcp__playwright-test__browser_take_screenshot,mcp__playwright-test__browser_close`

Call `planner_setup_page` with `project` `seed` and `seedFile` `seed/seed.spec.ts` once, before the first scenario. It prints the whole page, so do not call it again to reset. When `CLIENT_STATE_KEY` is set, save the seed state right after it: `() => sessionStorage.setItem('qa-seed-backup', localStorage.getItem('<CLIENT_STATE_KEY>'))`. To return the standard user (`STANDARD_USERNAME`) to the seed state between scenarios, restore it with `() => localStorage.setItem('<CLIENT_STATE_KEY>', sessionStorage.getItem('qa-seed-backup'))` and navigate to the scenario's start page. Call `planner_setup_page` again only when there is no `CLIENT_STATE_KEY`, or after a scenario signed in as another role.

If that server is not available or setup fails (for example the e2e config cannot load), use the `playwright` server (`@playwright/mcp`): the same tool names under `mcp__playwright__`, plus `mcp__playwright__browser_fill_form`. Start each scenario by clearing storage and signing in through the login page. Record which server was used in the report.

If neither server is available, stop and say so. Do not fall back to guessing expected results.

| Need | Tool |
|---|---|
| Page structure, element refs, exact visible text | `browser_snapshot` |
| Act on an element | `browser_click`, `browser_type`, `browser_fill_form`, `browser_select_option`, `browser_press_key` (use the `ref` from the latest snapshot) |
| Wait for a result | `browser_wait_for` with the text that should appear or disappear. Never a fixed time. |
| Requests the action made | `browser_network_requests` with `static: false` and a `filter` for the app's requests |
| JavaScript errors and warnings | `browser_console_messages` |
| Client state, test IDs, counts | `browser_evaluate` |
| A dialog that opens | `browser_handle_dialog`: record its message, then dismiss it. Never accept a destructive dialog. |
| Layout questions only | `browser_take_screenshot` |

Useful `browser_evaluate` functions:

- Reset to the seed state: `() => { localStorage.clear(); sessionStorage.clear(); }`, then navigate to the login page and sign in again.
- Read the app state's top-level shape (when `CLIENT_STATE_KEY` is set): `() => Object.keys(JSON.parse(localStorage.getItem('<CLIENT_STATE_KEY>') || '{}'))`.
- Count matches for a test ID: `() => document.querySelectorAll('[data-testid="<id>"]').length`.

### Keep tool output small

Browser output is the largest cost of this skill. These rules cut it without losing evidence:

- Read values with one `browser_evaluate` that returns only what the report needs (text, URL, counts, test IDs, the relevant state fields), instead of a new full-page `browser_snapshot`. Batch several reads, or several clicks on links that only navigate, into one call.
- When refs are needed, snapshot only the region: `browser_snapshot` with `target` set to the page's root test ID. Take a full-page snapshot once per new page.
- Actions return a link to a snapshot file. Do not open it unless the next step needs its refs.
- Call `browser_network_requests` with `static: false` and a `filter` for the app's own requests (for example `/api/`). Leave out analytics and route prefetches.
- Call `browser_console_messages` with `level: "error"` (or `"warning"` when warnings matter).

## Procedure

For each page group:

1. **Start from the seed state.** For the standard user (`STANDARD_USERNAME`), restore the saved seed state as described under Browser (on the fallback server, clear storage and sign in). For another role, clear storage and sign in as that role through the login page. This matches how each test starts.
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

5. **Close the browser** with `browser_close` when all groups are done.

## Report

Write `doc/<source>-verification-YYYY-MM-DD-HHMM.md` (new file per run):

```markdown
# <Source> - Verification Report
- Generated: <date time>
- Scenarios file: doc/<source>-test-scenarios.md
- Browser: playwright-test server from the seed test, or @playwright/mcp fallback, and why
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

Show the Proposed changes table and wait for approval. In the full `qa-e2e` workflow, this is an approval stop. Then:

1. Edit only the approved rows in `doc/<source>-test-scenarios.md`: the Status cell and the Expected result cell. Do not change IDs, titles or other rows.
2. If a strategy already exists, tell the user, or the agent, to re-run `qa-strategy` for the changed IDs, so their decisions move from `Explore first` to `Automate now`, and `Re-layer` notes are applied. In the Jira pipeline `qa-verify` runs before `qa-strategy`, so there is no strategy yet and nothing to re-run.

## Rules

- Mark a scenario `Ready` only after observing its result in this run. Quote text exactly.
- One scenario at a time from the seed state. Do not carry state from one scenario into the next.
- Do not trigger dialogs on purpose. Use non-executing payloads for security checks and record the rendered text.
- Do not edit specs, page classes, test data or the strategy. This skill changes only the two cells above, and only after approval.
- Keep secrets out of the report: no tokens, passwords, or full account numbers.
