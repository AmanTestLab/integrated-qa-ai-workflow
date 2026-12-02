---
name: qa-explore
description: Walk through a web application with the Playwright CLI browser and capture everything needed to design and automate test scenarios - pages, routes, forms, fields, validations, exact messages, states, test data, flows, data-testid attributes, network requests, console errors and client storage - then write a structured exploration report under doc/. Use when asked to explore, map, or survey an app before writing test cases.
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

Use the Playwright CLI, through Bash. It runs the same browser engine as the test suite, so there are no browser tools to load. Two scripts wrap it:

- `python3 scripts/qa_browser.py start` opens a browser session named `qa` at the suite's viewport (`VIEWPORT`), signed in as the standard user (`STANDARD_USERNAME`) from the saved session `e2e/.auth/standard.json`, on `HOME_PATH`. It prints one line when ready. If the saved session is missing or has expired, it signs in again by running the suite's `setup` project. `--url <path>` starts on another page, `--role <role>` loads another saved role, and `--signed-out` starts at `BASE_URL` with no saved session.
- `scripts/pwcli -s=qa <command>` runs one CLI command in that session. A command that fails prints `### Error` and still exits 0, so read the output.

Close the session with `python3 scripts/qa_browser.py stop` when the stage is done.

A target is a snapshot ref (`e15`), a CSS selector, or a Playwright locator in quotes, for example `"getByTestId('review-bill-btn')"`. Prefer the locator for an element that has a `data-testid`: it needs no snapshot.

Exploration starts signed out: run `python3 scripts/qa_browser.py start --signed-out`, which opens `BASE_URL`.

Use Claude in Chrome only if the user asks for it, or the Playwright CLI is not available. Record the tool used in the report.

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
| Dark mode, reduced motion | `set-color-scheme dark` then `clear-color-scheme`; `set-reduced-motion reduce` |
| Narrow layouts | `resize <width> <height>`, then restore `VIEWPORT` |
| Tabs | `tab-list`, `tab-new [url]`, `tab-select <index>`, `tab-close [index]` |

Useful `--raw eval` functions:

- Test IDs on the page: `() => [...document.querySelectorAll('[data-testid]')].map(e => ({ id: e.getAttribute('data-testid'), tag: e.tagName.toLowerCase(), text: (e.innerText || e.value || '').trim().slice(0, 60) }))`
- Storage keys: `() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) })`
- Shape of a stored value, keys only: `() => { const v = JSON.parse(localStorage.getItem('<key>') || '{}'); return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Array.isArray(x) ? 'array(' + x.length + ')' : typeof x])); }`

## Procedure

1. **Open the start URL.** Start the session signed out (see Browser), then take a `snapshot`.
2. **Record the entry page:** title, URL, every field (label, placeholder, type, required), buttons, links, checkboxes, visible copy, and the page's test IDs.
3. **Probe validation** on each form:
   - Submit empty.
   - Submit with invalid or wrong values.
   - Submit with valid values.
   - Record each exact error message and where it appears.
   - Note stale-state effects, such as an error that stays after the input is fixed.
4. **Authenticate** with each documented role. Record the post-login URL and landing page. Clear storage between roles with `--raw eval "() => { localStorage.clear(); sessionStorage.clear(); }"` and `cookie-clear`, then open the login page again.
5. **Crawl every navigation item** in the signed-in shell. For each page record:
   - Route and page title.
   - Headings and primary actions.
   - Forms: fields, types, options, defaults, required markers, submit and cancel controls.
   - Tables: columns, row count, pagination, filters, sorting, empty states.
   - Lists and badges: counts, statuses, units.
   - Test IDs: the list from `--raw eval`. Note controls that have none.
6. **Capture network traffic.** After each main action (sign-in, submit, filter, paginate), run `requests`. The first call shows the app's API paths; after that, filter the output for them (for example `| grep /api/`) so analytics and route prefetches stay out of it. Record method, path and status for requests to the app's own origin. Ignore static assets and third-party requests. If an action makes no request, record "client-side only". This decides which checks can run at the API layer.
7. **Capture client storage.** Record the storage keys and the shape of each app value (keys and types, not values). Note which actions change which keys.
8. **Capture console output.** Run `console warning` on each page. Record errors and warnings.
9. **Capture data.** Record the values shown (balances, dates, statuses) and whether they agree across pages, such as totals that should match their parts.
10. **Check UI-only features** and label them as such when the page says so. Check dark mode with `set-color-scheme dark`, then `clear-color-scheme`.
11. **Check guarded routes.** Clear storage, then visit each protected URL signed out. Record where it goes.
12. **Close the browser** with `python3 scripts/qa_browser.py stop`.
13. **Write the report** using the template below.

## Report template

Save as `doc/<PROJECT_SLUG>-exploration.md`:

```markdown
# <App name> - Exploration Report

- Start URL:
- Explored on: <date>
- Roles tested:
- Tooling: <Playwright CLI version (`scripts/pwcli --version`), viewport> or <other tool and why>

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
