---
name: qa-explore
description: Walk through a web application with the Playwright CLI browser (npx playwright cli) and capture everything needed to design and automate test scenarios - pages, routes, forms, fields, validations, exact messages, states, test data, flows, data-testid attributes, network requests, console errors and client storage - then write a structured exploration report under doc/. Use when asked to explore, map, or survey an app before writing test cases.
---

# qa-explore

Project settings come from `qa-project.env` at the repository root. Read it before anything else (`python3 scripts/qa_config.py` prints it, with secrets masked). Names in capitals in this skill, such as `PROJECT_SLUG`, `BASE_URL` or `JIRA_PROJECT_KEY`, are its keys, and `<PROJECT_SLUG>` in a path means that key's value.

Explore a web application as a QA engineer would. Produce a report that a scenario writer and an automation engineer can use without re-visiting the app.

## Inputs

- Start URL, held in `START_URL`:
  1. If the user provides a URL, use it.
  2. Otherwise use `BASE_URL` + `LOGIN_PATH`.

  Record it in the report's "Start URL" field.
- Credentials: the standard user from the config (`STANDARD_USERNAME`, `STANDARD_PASSWORD`, which may be set in `e2e/.env` instead), plus any the app publishes or the user supplies in chat. Never invent credentials, and never copy a password into the report.

## Browser: Playwright CLI
## Browser: Playwright CLI

Read `.claude/skills/qa-browser/SKILL.md` first. The browser is the suite's Playwright CLI (`npx playwright cli -s=qa <command>`, run from `e2e/`): the same engine as the tests, an isolated in-memory profile, the suite's viewport. Exploration starts signed out, from the start URL.

Use Claude in Chrome only if the user asks for it. Record the tool used in the report.

| Need | Command |
|---|---|
| Page structure, roles, names, refs, visible text | `snapshot` (the accessibility tree). Read it instead of guessing. |
| Act on an element | `click`, `fill`, `type`, `select`, `check`, `press`, using refs from the latest snapshot or a `data-testid` selector |
| Wait for a result | Actions wait for the page to settle; for a specific text, `run-code` with `waitFor()`. Never a fixed time. |
| Requests per action | `requests --filter` |
| JavaScript errors and warnings | `console warning` |
| Test IDs, storage, counts | `eval '<function>' --raw` (the functions are in `qa-browser`) |
| A dialog | Record the message from the action's output, then `dialog-dismiss` |
| Dark mode, reduced motion | `run-code` with `page.emulateMedia(...)` |
| Narrow layouts | `resize`, then restore `VIEWPORT` |
| Layout questions only | `screenshot` |

## Procedure

1. **Open the start URL** (`open <START_URL>`). Take a snapshot.
2. **Record the entry page:** title, URL, every field (label, placeholder, type, required), buttons, links, checkboxes, visible copy, and the page's test IDs.
3. **Probe validation** on each form:
   - Submit empty.
   - Submit with invalid or wrong values.
   - Submit with valid values.
   - Record each exact error message and where it appears.
   - Note stale-state effects, such as an error that stays after the input is fixed.
4. **Authenticate** with each documented role. Record the post-login URL and landing page. Clear storage between roles (`localstorage-clear`, `sessionstorage-clear`, `cookie-clear`).
5. **Crawl every navigation item** in the signed-in shell. For each page record:
   - Route and page title.
   - Headings and primary actions.
   - Forms: fields, types, options, defaults, required markers, submit and cancel controls.
   - Tables: columns, row count, pagination, filters, sorting, empty states.
   - Lists and badges: counts, statuses, units.
   - Test IDs: the list from `eval`. Note controls that have none.
6. **Capture network traffic.** After each main action (sign-in, submit, filter, paginate), run `requests` (static files are left out by default). The first call shows the app's API paths; after that, pass `--filter` for them (for example `--filter "/api/"`) so analytics and route prefetches stay out of the output. Record method, path and status for requests to the app's own origin. Ignore static assets and third-party requests. If an action makes no request, record "client-side only". This decides which checks can run at the API layer.
7. **Capture client storage.** Record the storage keys and the shape of each app value (keys and types, not values). Note which actions change which keys.
8. **Capture console output.** Run `console warning` on each page. Record errors and warnings.
8. **Capture console output.** Run `console warning` on each page. Record errors and warnings.
9. **Capture data.** Record the values shown (balances, dates, statuses) and whether they agree across pages, such as totals that should match their parts.
10. **Check UI-only features** and label them as such when the page says so. Check dark mode with `run-code` and `page.emulateMedia({ colorScheme: "dark" })`.
11. **Check guarded routes.** Clear storage, then visit each protected URL signed out. Record where it goes.
12. **Close the browser** with `close`.
13. **Write the report** using the template below.

## Report template

Save as `doc/<PROJECT_SLUG>-exploration.md`:

```markdown
# <App name> - Exploration Report

- Start URL:
- Explored on: <date>
- Roles tested:
- Tooling: <Playwright CLI (npx playwright cli) version, viewport> or <other tool and why>

## 1. Site map
| Route | Page | Access | Notes |

## 2. Pages and elements
### <Page>
- Purpose:
- Fields: name | type | required | default | options/constraints
- Actions: label | effect | destination
- Validation: trigger | exact message | location
- States: empty / loaded / error / loading
- Test IDs: id | element | text

## 3. Flows
Step-by-step paths a user takes, including success and failure branches.

## 4. Test data
| Role/value | Purpose | Observed behavior |

## 5. Network
| Action | Method | Path | Status | Notes |
State plainly which operations are client-side only.

## 6. Client storage
| Key | Shape (keys and types) | Changed by |

## 7. Console
| Page | Level | Message |

## 8. Observations and anomalies
Inconsistencies, stale states, unverified items, and UI-only features.

## 9. Scenario candidates
Brief list of behaviors worth a test, grouped by page or flow. Do not write full test cases here.
```

## Rules

- Record only what was observed. Mark anything unverified as unverified.
- Quote error messages exactly.
- Do not trigger dialogs on purpose. If one opens, record its message and dismiss it.
- Keep secrets out of the report: no tokens, session values, passwords, or full account numbers.
- Do not submit real-world financial actions beyond the test app's own flows, and do not use credentials that were not published by the app or supplied by the user.
- Do not write test cases or code in this skill. That belongs to the scenario and automation stages.
