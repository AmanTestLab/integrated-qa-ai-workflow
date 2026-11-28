---
name: qa-explore
description: Walk through a web application in the browser and capture everything needed to design test scenarios - pages, routes, forms, fields, validations, error messages, states, test data, and flows - then write a structured exploration report under doc/. Use when asked to explore, map, or survey an app before writing test cases.
---

# qa-explore

Explore a web application as a QA engineer would, and produce a report that a test-scenario writer can use without re-visiting the app.

## Inputs

- Start URL, held in the variable `START_URL`:
  1. If the user provides a URL in the prompt, set `START_URL` to that URL.
  2. Otherwise, set `START_URL` to `https://qaplayground.com/bank/login`.
  
  Use `START_URL` as the entry point for the exploration and record it in the report's "Start URL" field.
- Credentials, only if the app documents them publicly or the user supplies them in chat. Never invent credentials.

## Procedure

1. **Open a fresh tab** with the browser tools. Load tools with a single ToolSearch call. Close the tab when done.
2. **Record the entry page**: title, URL, every field (label, placeholder, type, required), buttons, links, checkboxes, and visible copy.
3. **Probe validation** on each form:
   - Submit empty.
   - Submit with invalid or wrong values.
   - Submit with valid values.
   - Record each exact error message and where it appears.
   - Note stale-state effects, such as an error that persists after the input is fixed.
4. **Authenticate** with each documented role, if any. Record the post-login URL and landing page.
5. **Crawl every navigation item** in the authenticated shell. For each page record:
   - Route and page title.
   - Headings and primary actions.
   - Forms: fields, types, options, defaults, required markers, and submit/cancel controls.
   - Tables: columns, row count, pagination, filters, sorting, and empty states.
   - Lists and badges: counts, statuses, and units.
6. **Capture data**: the values shown (balances, dates, statuses) and whether they are consistent across pages, such as totals that should match their parts.
7. **Check UI-only features** and label them as such when the page says so.
8. **Check guarded routes** by visiting protected URLs in a logged-out state if possible. Otherwise say it was not verified.
9. **Write the report** to `doc/` using the template below.

## Use the accessibility tree and page text, not guesses

- `read_page` with `filter: interactive` gives element refs, roles, and hrefs. Use these for the route map.
- `get_page_text` gives visible copy and table data.
- Take a screenshot only when layout or state is unclear.
- Form inputs may not update framework state through `form_input`. If a field's value looks wrong, clear it with triple-click and retype with `type`.

## Report template

Save as `doc/<app-slug>-exploration.md`:

```markdown
# <App name> - Exploration Report

- Start URL:
- Explored on: <date>
- Roles tested:
- Tooling: <browser tool used>

## 1. Site map
| Route | Page | Access | Notes |

## 2. Pages and elements
### <Page>
- Purpose:
- Fields: name | type | required | default | options/constraints
- Actions: label | effect | destination
- Validation: trigger | exact message | location
- States: empty / loaded / error / loading

## 3. Flows
Step-by-step paths a user takes, including success and failure branches.

## 4. Test data
| Role/value | Purpose | Observed behavior |

## 5. Observations and anomalies
Inconsistencies, stale states, unverified items, and UI-only features.

## 6. Scenario candidates
Brief list of behaviors worth a test, grouped by page or flow. Do not write full test cases here.
```

## Rules

- Record only what was observed. Mark anything unverified as unverified.
- Quote error messages exactly.
- Do not submit real-world financial actions beyond the test app's own flows, and do not use credentials that were not published by the app or supplied by the user.
- Do not write test cases or code in this skill. That belongs to the scenario and automation stages.
