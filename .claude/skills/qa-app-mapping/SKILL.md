---
name: qa-app-mapping
description: Map each acceptance criterion of a Jira ticket onto the live app under test with the Playwright test agents' browser (the playwright-test MCP server, started from the suite's seed test). For each criterion it records the page, the controls and their locators, the current behavior, and whether the app already behaves as required, behaves differently, or has nothing for it yet, plus questions for the product owner. Writes doc/jira-<key>-app-mapping.md for qa-scenarios. Used by the playwright-test-planner agent and by the qa-e2e Jira pipeline. Use after qa-jira-ticket, or when asked to map, ground or plan a Jira ticket against the app.
---

# qa-app-mapping

Project settings come from `qa-project.env` at the repository root. Read it before anything else (`python3 scripts/qa_config.py` prints it, with secrets masked). Names in capitals in this skill, such as `PROJECT_SLUG`, `BASE_URL` or `JIRA_PROJECT_KEY`, are its keys, and `<PROJECT_SLUG>` in a path means that key's value.

A Jira ticket says what should happen. This skill finds where each requirement lands in the live app and what the app does there today, before any scenario is written. It is the requirement-analysis step of the Playwright planner. It is read-only: it does not change the app's data in a way that matters, the ticket, or the scenarios.

## Inputs

1. The ticket key, for example `ABC-123`. Below, `<key>` is the key in lowercase.
2. `doc/jira-<key>-context.md`, from `qa-jira-ticket`. If it is missing, stop and ask for `qa-jira-ticket` to run first.
3. `doc/<PROJECT_SLUG>-exploration.md`, if it exists: routes, test IDs and test users, to find pages faster.

## Browser

Use the `playwright-test` MCP server (the Playwright test agents' server). It reads `e2e/playwright.config.ts` and opens the page by running the seed test, so the browser starts from the saved session of the standard user (`STANDARD_USERNAME`), at the suite's viewport and base URL.

Load the tools in one ToolSearch call:

`select:mcp__playwright-test__planner_setup_page,mcp__playwright-test__browser_snapshot,mcp__playwright-test__browser_navigate,mcp__playwright-test__browser_navigate_back,mcp__playwright-test__browser_click,mcp__playwright-test__browser_type,mcp__playwright-test__browser_select_option,mcp__playwright-test__browser_press_key,mcp__playwright-test__browser_hover,mcp__playwright-test__browser_wait_for,mcp__playwright-test__browser_evaluate,mcp__playwright-test__browser_network_requests,mcp__playwright-test__browser_console_messages,mcp__playwright-test__browser_handle_dialog,mcp__playwright-test__browser_generate_locator,mcp__playwright-test__browser_take_screenshot,mcp__playwright-test__browser_close`

1. Call `planner_setup_page` once, with `project` set to `seed` and `seedFile` set to `seed/seed.spec.ts`, before any other browser tool. It prints the whole page; use that output as the first page's snapshot instead of taking another.
2. If it fails (for example the config cannot load, or the session file is missing), say so in the report's Tooling line. Then use the `playwright` MCP server (`@playwright/mcp`) with the same tool names under `mcp__playwright__`: clear `localStorage` and `sessionStorage`, open `BASE_URL` + `LOGIN_PATH`, and sign in as the standard user (`STANDARD_USERNAME`). `browser_generate_locator` is not available there; record the `data-testid` or role and name from the snapshot instead.
3. For another role, clear storage and sign in as that role through the login page.

Use `browser_snapshot` to read pages. Take a screenshot only when layout matters.

### Keep tool output small

Browser output is the largest cost of this skill. These rules cut it without losing evidence:

- Read values with one `browser_evaluate` that returns only what the report needs (text, URL, counts, test IDs, the relevant state fields), instead of a new full-page `browser_snapshot`. Batch several reads, or several clicks on links that only navigate, into one call.
- When refs are needed, snapshot only the region: `browser_snapshot` with `target` set to the page's root test ID. Take a full-page snapshot once per new page.
- Actions return a link to a snapshot file. Do not open it unless the next step needs its refs.
- Call `browser_network_requests` with `static: false` and a `filter` for the app's own requests (for example `/api/`). Leave out analytics and route prefetches.
- Call `browser_console_messages` with `level: "error"` (or `"warning"` when warnings matter).

## Procedure

1. **List the criteria.** Take each acceptance criterion and business rule from the context report, with its exact text. Number them `AC1`, `AC2`, and so on, in the report's order. If the ticket has no acceptance criteria, map the business rules and say so.
2. **Find where each one lands.** For each criterion, open the page or flow it concerns. Record:
   - Route and page.
   - Controls involved: for each one, its locator from `browser_generate_locator` (or its `data-testid`, or role and name).
   - Current behavior: do the action the criterion describes, with harmless values, and record the exact text, value or URL that results. Use `browser_wait_for` with text, never a fixed time.
   - Requests the action made (`browser_network_requests` with `static: false` and a `filter` for the app's requests): method, path, status, or "client-side only".
   - Console errors, if any.
3. **Classify each criterion:**

| Status | Meaning |
|---|---|
| `Behaves as required` | The app already does what the criterion says. Quote the observed text or value. |
| `Behaves differently` | The app has the feature, but the result differs from the criterion. Quote both. |
| `Not present` | Nothing in the app implements it yet (no page, control or behavior). |
| `Not observable here` | It cannot be seen in one browser session (server rules, timing, other users). |

4. **Write questions for the product owner.** For each ambiguity, conflict between the ticket and the app, missing value (limit, message, rule), and state the ticket does not cover (empty, error, loading, other roles). One question per item, naming the criterion.
5. **Close the browser** with `browser_close`.
6. **Write the report** below. Do not post it to Jira.

## Report

Write `doc/jira-<key>-app-mapping.md`. Each run replaces the file, since it describes the app at one point in time; the Generated line records when.

```markdown
# Jira <KEY> - App Mapping

- Context: doc/jira-<key>-context.md
- Generated: <date time>
- Tooling: playwright-test MCP server (seed: seed/seed.spec.ts, project seed), or the fallback used and why
- Result: as required N, differently N, not present N, not observable N

## Criteria
| AC | Criterion (as written) | Page / route | Status |

## Details
### AC1 <short name>
- Criterion: "<exact text>"
- Page: <route>
- Controls: <name> | <locator>
- Steps done: <short list>
- Observed: "<exact text or value>"
- Network: <method path status>, or "client-side only"
- Console: <messages>, or "none"
- Status: <status>, because <one line>

## Questions for the product owner
| # | AC | Question |

## Not covered by the ticket
States, roles and paths the app has around these pages that no criterion mentions.
```

## How the next stages use it

- `qa-scenarios` reads it with the context report. `Behaves as required` items can be written as `Ready`, quoting the observed text. `Behaves differently` items become `Defect candidate`, because the ticket wins over the app. `Not present` and `Not observable here` items stay `Verify`.
- `qa-generate-test` can reuse the recorded locators when it adds page-class methods.

## Rules

- Record only what was observed in this run. Quote text exactly.
- Do not submit actions that change shared or real data beyond the app's own browser-held test state, and never on a production environment. Do not run destructive actions (reset, delete, lockout). Mark them `Not observable here` instead.
- Do not trigger dialogs on purpose. If one opens, record its message with `browser_handle_dialog` and dismiss it.
- Keep secrets out of the report: no tokens, passwords, or full account numbers.
- Do not write scenarios, tests or Jira comments in this skill.
