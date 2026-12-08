---
name: qa-app-mapping
description: Map each acceptance criterion of a Jira ticket onto the live app under test with the Playwright CLI browser (started from the standard user's saved session). For each criterion it records the page, the controls and their locators, the current behavior, and whether the app already behaves as required, behaves differently, or has nothing for it yet, plus questions for the product owner. Writes doc/jira-<key>-app-mapping.md for qa-scenarios. Used by the playwright-test-planner agent and by the qa-e2e Jira pipeline. Use after qa-jira-ticket, or when asked to map, ground or plan a Jira ticket against the app.
---

# qa-app-mapping

Project settings come from `qa-project.env` at the repository root. Read it before anything else (`python3 scripts/qa_config.py` prints it, with secrets masked). Names in capitals in this skill, such as `PROJECT_SLUG`, `BASE_URL` or `JIRA_PROJECT_KEY`, are its keys, and `<PROJECT_SLUG>` in a path means that key's value.

A Jira ticket says what should happen. This skill finds where each requirement lands in the live app and what the app does there today, before any scenario is written. It is the requirement-analysis step of the Playwright planner. It is read-only: it does not change the app's data in a way that matters, the ticket, or the scenarios.

## Inputs

1. The ticket key, for example `ABC-123`. Below, `<key>` is the key in lowercase.
2. `doc/jira-<key>-context.md`, from `qa-jira-ticket`. If it is missing, stop and ask for `qa-jira-ticket` to run first.
3. `doc/<PROJECT_SLUG>-exploration.md`, if it exists: routes, test IDs and test users, to find pages faster.

## Browser: Playwright CLI

Use the Playwright CLI, through Bash. It runs the same browser engine as the test suite, so there are no browser tools to load. Two scripts wrap it:

- `python3 scripts/qa_browser.py start` opens a browser session named `qa` at the suite's viewport (`VIEWPORT`), signed in as the standard user (`STANDARD_USERNAME`) from the saved session `e2e/.auth/standard.json`, on `HOME_PATH`. It prints one line when ready. If the saved session is missing or has expired, it signs in again by running the suite's `setup` project. `--url <path>` starts on another page, `--role <role>` loads another saved role, and `--signed-out` starts at `BASE_URL` with no saved session.
- `scripts/pwcli -s=qa <command>` runs one CLI command in that session. A command that fails prints `### Error` and still exits 0, so read the output.

Close the session with `python3 scripts/qa_browser.py stop` when the stage is done.

A target is a snapshot ref (`e15`), a CSS selector, or a Playwright locator in quotes, for example `"getByTestId('review-bill-btn')"`. Prefer the locator for an element that has a `data-testid`: it needs no snapshot.

For another role, run `python3 scripts/qa_browser.py start --signed-out`, then sign in as that role through the login page.

| Need | Command |
|---|---|
| Find elements and exact visible text | `find "<text>"` (matching nodes only) |
| Page structure, roles, names, refs | `snapshot [target]` (the whole page, or the region under a ref or selector; `--depth <n>` limits it) |
| Act on an element | `click <target>`, `fill <target> <text>`, `select <target> <value>`, `check`, `uncheck`, `press <key>` |
| Wait for a result | `run-code "async page => { await page.getByText('<text>').waitFor(); }"`. Never a fixed time. |
| Read values, counts, URL, client state | `--raw eval "<function>"`, which prints only the result |
| Several steps in one call | `run-code "async page => { ...; return ...; }"`, which returns only what the code returns |
| Requests the actions made | `requests`; filter to the app's own requests with `\| grep /api/`. `request <n>` shows one in full. |
| JavaScript errors and warnings | `console warning` (or `console error`) |
| A dialog | `dialog-dismiss` after recording its message. Never accept a destructive dialog. |
| A locator for an element | `--raw generate-locator <ref>` |
| Layout questions only | `screenshot [target]` |

### Keep tool output small

Browser output is the largest cost of this skill. These rules cut it without losing evidence:

- Read values with one `--raw eval` or `run-code` that returns only what the report needs (text, URL, counts, test IDs, the relevant state fields), instead of a new snapshot. Batch several reads, or several clicks on links that only navigate, into one `run-code`.
- Use `find` before `snapshot`. When refs are needed, snapshot only the region: `snapshot "getByTestId('<page root test ID>')"`. Take a full-page snapshot once per new page.
- Actions print a link to a snapshot file. Do not open it unless the next step needs its refs.
- Filter `requests` to the app's own requests (for example `| grep /api/`). Leave out analytics and route prefetches.
- Use `console error` unless warnings matter.

## Procedure

1. **List the criteria.** Take each acceptance criterion and business rule from the context report, with its exact text. Number them `AC1`, `AC2`, and so on, in the report's order. If the ticket has no acceptance criteria, map the business rules and say so.
2. **Find where each one lands.** For each criterion, open the page or flow it concerns. Record:
   - Route and page.
   - Controls involved: for each one, its locator from `generate-locator` (or its `data-testid`, or role and name).
   - Current behavior: do the action the criterion describes, with harmless values, and record the exact text, value or URL that results. Wait with `run-code` and `waitFor` on text, never a fixed time.
   - Requests the action made (`requests`, filtered to the app's own requests): method, path, status, or "client-side only".
   - Console errors, if any.
3. **Classify each criterion:**

| Status | Meaning |
|---|---|
| `Behaves as required` | The app already does what the criterion says. Quote the observed text or value. |
| `Behaves differently` | The app has the feature, but the result differs from the criterion. Quote both. |
| `Not present` | Nothing in the app implements it yet (no page, control or behavior). |
| `Not observable here` | It cannot be seen in one browser session (server rules, timing, other users). |

4. **Write questions for the product owner.** For each ambiguity, conflict between the ticket and the app, missing value (limit, message, rule), and state the ticket does not cover (empty, error, loading, other roles). One question per item, naming the criterion.
5. **Close the browser** with `python3 scripts/qa_browser.py stop`.
6. **Write the report** below. Do not post it to Jira.

## Report

Write `doc/jira-<key>-app-mapping.md`. Each run replaces the file, since it describes the app at one point in time; the Generated line records when.

```markdown
# Jira <KEY> - App Mapping

- Context: doc/jira-<key>-context.md
- Generated: <date time>
- Tooling: Playwright CLI (session started by `scripts/qa_browser.py` from the saved standard-user session)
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
- Do not trigger dialogs on purpose. If one opens, record its message, then dismiss it with `dialog-dismiss`.
- Keep secrets out of the report: no tokens, passwords, or full account numbers.
- Do not write scenarios, tests or Jira comments in this skill.
