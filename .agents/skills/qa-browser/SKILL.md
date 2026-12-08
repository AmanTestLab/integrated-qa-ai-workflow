---
name: qa-browser
description: How the QA workflow drives a live browser with the Playwright CLI (`npx playwright cli`, from the suite's own Playwright), instead of an MCP server. Covers starting from the saved seed session or signed out, resetting state between scenarios, reading values cheaply, network, console, storage, locator generation, dialogs, emulation and closing. Read by qa-explore, qa-framework-setup, qa-app-mapping, qa-verify, qa-generate-test and qa-heal before their first browser step. Use whenever a stage needs to look at the live app.
---

# qa-browser

The workflow's browser is the Playwright CLI that ships with the suite's Playwright (`npx playwright cli`). There is no Playwright MCP server. Every browser step is a shell command, so it works the same in Codex and Claude Code, and the browser engine and version always match the tests.

Project settings come from `qa-project.env` (`python3 scripts/qa_config.py` prints them). Names in capitals are its keys.

## Setup

- Run every command from `e2e/`, as `npx playwright cli -s=qa <command>`. The CLI reads `e2e/.playwright/cli.config.json`: headless Chromium, an isolated in-memory profile, the suite's viewport (`VIEWPORT`), console level `warning`. That file is generated: after changing `VIEWPORT`, run `python3 scripts/qa_config.py --sync-cli` and `npx playwright cli close-all`.
- `-s=qa` names the session. Use one session per stage. Use a second name (for example `-s=qa-admin`) only when two roles must be open at once.
- Snapshots, screenshots and other files go to `.playwright-cli/` at the repository root (ignored by git).
- `npx playwright cli --help <command>` prints a command's options. The CLI's own guide is `e2e/node_modules/playwright-core/lib/tools/skills/playwright-cli/SKILL.md`.
- If the browser is not installed, run `npx playwright install chromium`. If a session hangs, run `npx playwright cli kill-all`.

## Start from the seed state (standard user)

The suite's `setup` project saves the standard user's session to `e2e/.auth/standard.json`. Every UI test starts from it, so every live check does too:

```bash
npx playwright cli -s=qa open
npx playwright cli -s=qa state-load .auth/standard.json
npx playwright cli -s=qa goto <BASE_URL><HOME_PATH>
```

If `.auth/standard.json` is missing or the page lands on `LOGIN_PATH`, run `npx playwright test --project=setup --retries=0` and try again. If that fails, report it; `qa-framework-setup` owns the sign-in.

**Reset between scenarios.** Return to the seed state without reopening the browser:

```bash
npx playwright cli -s=qa localstorage-clear
npx playwright cli -s=qa sessionstorage-clear
npx playwright cli -s=qa state-load .auth/standard.json
npx playwright cli -s=qa goto <scenario start URL>
```

**Signed out, or another role.** The isolated profile starts empty. For a signed-out check, clear storage (and `cookie-clear`) and go to `BASE_URL` + `LOGIN_PATH`. For another role, sign in through the login page with a published test user from `e2e/testData/users.ts`, or load `.auth/<role>.json` when `SESSION_USERS` saves it.

## Commands

Element targets are refs from the latest snapshot (`e15`) or a unique selector (`"[data-testid=transfer-submit]"`). Prefer the `data-testid` selector when the element has one: it does not need a fresh snapshot.

| Need | Command |
|---|---|
| Page structure, roles, names, refs, visible text | `snapshot` (the accessibility tree). `snapshot "<selector or ref>"` for one region. |
| Find text without reading the whole tree | `find "<text>"` or `find --regex "<pattern>"` |
| Navigate | `goto <url>`, `go-back`, `go-forward`, `reload` |
| Act on an element | `click`, `fill <target> "<text>"` (`--submit` presses Enter), `type "<text>"`, `select <target> <value>`, `check`, `uncheck`, `hover`, `press <Key>` |
| Read values: text, URL, counts, test IDs, state | `eval '<function>' --raw` |
| Wait for a result | Actions wait for the page to settle. To wait for a specific element or text: `run-code 'async page => { await page.getByText("<text>").waitFor(); }'`. Never a fixed time. |
| Requests an action made | `requests --filter "<app API pattern>"` (static files are left out by default; `request <n>` shows one in full) |
| JavaScript errors and warnings | `console error` or `console warning` |
| Client storage | `localstorage-list`, `localstorage-get <key> --raw`, `sessionstorage-list`, `cookie-list` |
| Recommended locator for an element | `generate-locator <ref>`. Every action also prints the Playwright code it ran. |
| A dialog that opened | The action's output shows it. Record the message, then `dialog-dismiss`. Never accept a destructive dialog. |
| Dark mode, reduced motion | `run-code 'async page => { await page.emulateMedia({ colorScheme: "dark" }); }'` (or `reducedMotion: "reduce"`) |
| Narrow layouts | `resize <w> <h>`, then restore `VIEWPORT` |
| Layout questions only | `screenshot` (or `screenshot <target>`) |
| Tabs | `tab-list`, `tab-select <n>`, `tab-close` |
| Finish | `close` (or `close-all`) |

Shell quoting: wrap a function in single quotes and use double quotes inside it. When the function itself needs a single quote, put it in a file and use `run-code --filename <file>`.

Useful `eval` functions:

- Test IDs on the page: `'() => [...document.querySelectorAll("[data-testid]")].map(e => ({ id: e.getAttribute("data-testid"), tag: e.tagName.toLowerCase(), text: (e.innerText || e.value || "").trim().slice(0, 60) }))'`
- Count matches per test ID: `'() => Object.fromEntries(["<id1>", "<id2>"].map(id => [id, document.querySelectorAll("[data-testid=\"" + id + "\"]").length]))'`
- Storage keys: `'() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) })'`
- Shape of the app state, keys and types only (when `CLIENT_STATE_KEY` is set): `'() => { const v = JSON.parse(localStorage.getItem("<CLIENT_STATE_KEY>") || "{}"); return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Array.isArray(x) ? "array(" + x.length + ")" : typeof x])); }'`

## Keep output small

Browser output is the largest cost of a browser stage.

- Read values with one `eval ... --raw` that returns only what the report needs, instead of a new full-page snapshot. Batch several reads into one call.
- Take a full-page `snapshot` once per new page. After that, snapshot only the region you need, or use `find`.
- Actions print a link to a snapshot file in `.playwright-cli/`. Do not open it unless the next step needs its refs.
- Filter `requests` to the app's own requests (for example `--filter "/api/"`). Leave out analytics and route prefetches.
- Ask `console` for `error`, or `warning` when warnings matter.

## Rules

- Do not trigger dialogs on purpose.
- Keep secrets out of reports: no tokens, session values, passwords or full account numbers. `localstorage-get` and `request` can print them; quote only the fields you need.
- Close the session when the stage is done.
- In CI, only `qa-heal` opens a live browser (the `qa-heal.yml` workflow prepares Chromium and the saved session). The other stages skip the live step there and rely on traces and `error-context.md`.
- Use another browser tool only when the user asks for it.
