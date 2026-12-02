---
name: qa-framework-setup
description: Set up the e2e project layer for the app in qa-project.env (sign-in adapter, roles, fixtures, test data, PROJECT.md), verified by a live sign-in. Use after qa-explore for a new project, when `qa_framework.py verify` or the setup project fails, or when the app's sign-in changes. Asks approval before removing another project's files. Opens a pull request, then asks whether to continue with the exploration report or a Jira ticket. Never changes the shared framework layer.
---

# qa-framework-setup

Project settings come from `qa-project.env` at the repository root. Read it before anything else (`python3 scripts/qa_config.py` prints it, with secrets masked). Names in capitals in this skill, such as `PROJECT_SLUG`, `BASE_URL` or `JIRA_PROJECT_KEY`, are its keys, and `<PROJECT_SLUG>` in a path means that key's value.

The e2e framework is shared and fixed. This skill writes only the project adapters it needs, so the rest of the pipeline (`qa-verify`, `qa-app-mapping`, `qa-generate-test`, `qa-heal`) can start from a signed-in seed session. It does not design a framework, choose a structure, or write scenario tests.

## The contract

The shared layer is every path in `framework-manifest.txt`. Do not edit any of them. The framework relies on these project files, which this skill owns:

| File | Must provide |
|---|---|
| `e2e/pages/LoginPage.ts` | `export class LoginPage extends BasePage` with `async goto()` (opens the sign-in page and waits until it is ready) and `async signIn(username, password)` (completes sign-in). Locators for the form, from the app's test IDs. |
| `e2e/fixtures/index.ts` | `framework.extend<ProjectFixtures>(...)` from `./framework`, a `loginPage` fixture, one fixture per page object, and `export const test` and `export { expect }`. Optionally `appState` replaced by a project subclass. |
| `e2e/testData/users.ts` | `USERS` (every published or configured test user, credentials from `env.requireCredentials('<ROLE>')` or `env.credentials(...)`) and `SESSION_USERS` (roles the auth setup signs in once; must include `standard`; empty for an app without sign-in). |
| `e2e/testData/routes.ts` | `ROUTES` (paths relative to `BASE_URL` for the sign-in page, the home page and the routes in the exploration report) and `URL_PATTERNS` for `toHaveURL`. |
| `e2e/testData/index.ts` | Re-exports the `testData` modules. |
| `e2e/pages/<Home>Page.ts` | The page at `HOME_PATH`, with the element that shows a signed-in user. |
| `e2e/api/<App>StateApi.ts` | Only when `CLIENT_STATE_KEY` is set and app-specific readers are needed: a subclass of `AppStateApi`. |
| `PROJECT.md` | The short list of app facts that change how tests are written (see Step 7). |

The auth setup (`e2e/auth/auth.setup.ts`, shared) calls `loginPage.goto()` and `loginPage.signIn()` for each role in `SESSION_USERS`, then waits until the URL path equals `HOME_PATH`. So `HOME_PATH` must be the page a signed-in user lands on. If the app lands elsewhere, fix `HOME_PATH` in `qa-project.env`, not the setup.

`python3 scripts/qa_framework.py verify` checks the contract statically. The `setup` and `seed` projects passing checks it for real.

## Inputs

1. `qa-project.env`. Run `python3 scripts/qa_config.py --check` first and stop on any PROBLEM.
2. The exploration report `doc/<PROJECT_SLUG>-exploration.md`: entry page and sign-in flow, roles and test data, Test IDs, Network, Client storage. If it is missing, stop and ask for `qa-explore` to run first. A Jira source does not replace it, because the sign-in must be observed.
3. `framework-manifest.txt`, `CLAUDE.md`, `e2e/README.md` and the shared code it names (`auth/`, `fixtures/framework.ts`, `pages/base/BasePage.ts`, `api/AppStateApi.ts`, `env/config.ts`), so the adapters fit them.
4. The current project layer: `python3 scripts/qa_framework.py files --project`.

## Procedure

### Step 1: decide what to keep

Compare the current project layer with the configured app:

- Files written for this app (their routes, test IDs and messages appear in this app's exploration report, and `doc/` files carry `<PROJECT_SLUG>` or a Jira key of `JIRA_PROJECT_KEY`): keep them. Only repair what `verify` or the setup run reports.
- Files from another app (a `doc/` prefix other than `<PROJECT_SLUG>` and `jira-*` of this project, page classes or specs for routes and test IDs that this app does not have, a `PROJECT.md` that names another app): list them.

STOP and show the list of files to remove, grouped by folder, with the reason for each group. Remove only after the user approves. Then use `git rm` for tracked files, so the removal is reviewable. Never remove a shared-layer file. If you cannot tell which app a file belongs to, keep it and ask.

### Step 2: confirm the sign-in live

Use the Playwright CLI, since the saved session does not exist until this skill is done. Start a signed-out session on the login page with `python3 scripts/qa_browser.py start --signed-out --url <LOGIN_PATH>`, and drive it with `scripts/pwcli -s=qa <command>`: `find`, `snapshot`, `click`, `fill`, `press`, `run-code` to wait for text, `--raw eval` and `requests`. A failed command prints `### Error` and still exits 0, so read the output.

1. Open `BASE_URL` + `LOGIN_PATH` (the session starts signed out, with no saved sign-in) and take a `snapshot`.
2. Record the controls of the sign-in form: `data-testid` first, then role and accessible name.
3. Sign in as the standard user. Record the URL after sign-in, the element that shows the user is signed in, and the requests made.
4. Compare with the exploration report. If they differ, the live result wins. Note the difference in the final report.
5. Close the browser with `python3 scripts/qa_browser.py stop`.

Classify the sign-in and act:

| Sign-in type | Adapter |
|---|---|
| Username and password form | `LoginPage.goto()` opens `ROUTES.login` and waits for the submit control; `signIn()` fills the fields and submits. |
| Form in several steps (username, then password) | `signIn()` performs each step, waiting on the next step's control. |
| Sign-in through an API (the app accepts a token or session from a request) | `signIn()` makes the request through `this.page.request`, then opens `HOME_PATH`. Put the request in a project `api/` class and call it from the page method. |
| No sign-in (public app) | `SESSION_USERS = {}`. `LoginPage.goto()` opens `HOME_PATH`; `signIn()` throws, saying the app has no sign-in. Leave `LOGIN_PATH` and the standard credentials blank in `qa-project.env`. |
| SSO redirect, multi-factor, one-time code, CAPTCHA | STOP. Do not automate a real identity provider or a person's second factor. Ask the user for a test route: a test tenant or user without the second factor, an API token for test users, a TOTP secret for a test account stored in `e2e/.env` and CI secrets, or a test-only sign-in bypass. Continue only with what the user provides. |

Other roles: take every published or configured test user from the exploration report's Test data section. A role whose sessions tests will reuse goes in `SESSION_USERS`; a role used only for negative sign-in (locked, wrong password) goes only in `USERS`. Credentials come from `<ROLE>_USERNAME` and `<ROLE>_PASSWORD` in `qa-project.env` (published demo accounts only) or `e2e/.env` (anything real). Never write a real password into a committed file.

### Step 3: write the adapters

Write the files in the contract table, smallest first. Follow `e2e/README.md`, `CLAUDE.md` and the `playwright-best-practices` skill: locators only in page classes, `data-testid` first, routes relative to `BASE_URL` (no leading slash), web-first waits, no fixed waits, no `process.env` outside `env/config.ts`.

- Start each project file with a one-line comment saying it is a project file and what it holds.
- `fixtures/index.ts` imports `test as framework` from `./framework`. If `CLIENT_STATE_KEY` is set and specs will need app-specific readers, add `api/<App>StateApi.ts` extending `AppStateApi`, and override `appState` with it. Otherwise leave `appState` to the framework.
- Add a page class for `HOME_PATH` only with what the sign-in check needs. `qa-generate-test` adds the rest later.
- Do not write specs. The first scenario tests come from `qa-generate-test`.

### Step 4: check statically

From `e2e/`: `npm ci` if `node_modules` is missing, then `npm run typecheck` and `npm run lint`. From the repository root: `python3 scripts/qa_framework.py verify`. Fix every problem in the project files.

### Step 5: run the setup and the seed

From `e2e/`:

```bash
rm -rf .auth
npx playwright test --project=setup --retries=0
npx playwright test --project=seed --retries=0
```

If a run fails, read `test-results/**/error-context.md` and the trace before changing anything:

| Evidence | Fix |
|---|---|
| Sign-in control not found | Locator in `LoginPage`. Check it in the snapshot from Step 2. |
| Stays on the sign-in page with an error | Credentials or role. Check the values in `qa-project.env` and `e2e/.env`; never guess a password. |
| Signed in, but the URL check times out | The app lands somewhere other than `HOME_PATH`. Correct `HOME_PATH` in `qa-project.env` after confirming the landing page live. |
| Seed opens the sign-in page instead of `HOME_PATH` | The session is not kept in storage the framework saves (for example an in-memory token). Report it: this needs a framework change. |
| Site unreachable, 5xx, certificate error | Environment. Stop and report. Do not change code. |

Change one thing per attempt, justified by the evidence. Stop after 3 attempts on the same failure and report what was tried.

When the Playwright CLI is available, confirm that `python3 scripts/qa_browser.py start` opens `HOME_PATH` signed in, then close it with `python3 scripts/qa_browser.py stop`. That is how `qa-verify` and `qa-app-mapping` will start.

### Step 6: stability

```bash
npx playwright test --project=setup --project=seed --repeat-each=3 --retries=0
```

Every repetition must pass. Run `npm test` once as well, if specs exist, and report its result without fixing specs here.

### Step 7: PROJECT.md

Write `PROJECT.md` at the repository root: one heading `# Current project: <PROJECT_NAME>`, the one-paragraph note that it is the project layer and imported by `CLAUDE.md`, then short bullets, only from observation:

- App: what it is, `BASE_URL`.
- Data: where it keeps its data (server, `localStorage` under `CLIENT_STATE_KEY`, both), and which operations make real requests (from the Network section).
- Selectors: whether it exposes `data-testid`, and where it does not.
- State: whether each test context starts from a known seed, so values can be asserted exactly, or whether data is shared and tests must create their own.
- Sign-in: the type from Step 2, where it lands, and how test users are provided.
- Roles: each role and what it is for.

Keep it under 15 lines. No secrets.

### Step 8: commit and open a pull request (only when Steps 4 to 6 are green)

1. **Scope.** Stage only the files this run created, changed or removed: the project adapters, `PROJECT.md`, the removals approved in Step 1, and `qa-project.env` if `HOME_PATH` or `LOGIN_PATH` was corrected. Check `python3 scripts/qa_framework.py changed`: it must not list a file this run touched. Leave unrelated changes unstaged.
2. **Branch.** If the current branch is `GIT_BASE_BRANCH`, create `chore/framework-setup-<PROJECT_SLUG>`. Never commit to `GIT_BASE_BRANCH`.
3. **Commit.** Subject `chore(e2e): set up the project layer for <PROJECT_NAME>`, a body listing the files and the sign-in type, ending with the line `Generated by the qa-framework-setup skill.`
4. **Push** with `git push -u origin <branch>`. Never force-push.
5. **Open the PR** with `gh pr create --base <GIT_BASE_BRANCH>` (or the GitHub MCP `create_pull_request` tool if `gh` is not authenticated), unless one is already open for the branch. Sections: Sign-in (type and how it was confirmed), Roles, Files (added, changed, removed), Run result (setup, seed, repeat-each, from the actual output), Needs a human. End with `Generated by the qa-framework-setup skill.` Do not merge it.

If the caller says not to commit, skip this step and list the changed files.

### Step 9: stop and ask the user (after the pull request is open)

Do not start any other stage. End the run with this question, filled in with the real values:

> The framework setup for `<PROJECT_NAME>` is green and the pull request is open: `<PR URL>`.
> What should happen next?
> 1. Continue with the exploration report: write the scenarios from `doc/<PROJECT_SLUG>-exploration.md` and complete the test automation (the app pipeline from `qa-scenarios` onward, with its approval stops).
> 2. Provide a Jira ticket key: run the Jira pipeline for that ticket (from `qa-jira-ticket` onward, with its approval stops).

Wait for the answer. Option 1 starts at `qa-scenarios` on the exploration report. Option 2 starts at `qa-jira-ticket` for the key the user gives, and the framework check (J0) passes first because the setup is already done. If the user gives neither, stop again and repeat the question. If Steps 4 to 6 were not green, do not reach this step: report what failed and ask how to proceed.

## Report

Finish with: the sign-in type, roles and where their credentials come from, files written and removed, the `verify`, setup, seed and stability results from the actual runs, differences between the exploration report and the live app, anything that needs a framework change, the pull request URL, and the question from Step 9.

## Rules

- Never edit a path in `framework-manifest.txt`. If the app cannot work with the shared framework (for example a session the framework cannot save), stop and report it as a framework change for the workflow repository.
- Remove files only after the user approves the list in Step 1.
- Never automate a real identity provider, a person's second factor or a CAPTCHA. Ask for a test route.
- No real credentials in committed files. Published demo accounts may go in `qa-project.env`; anything else goes in `e2e/.env` and CI secrets.
- Do not write scenario tests or scenario documents. Do not post to Jira.
- Do not continue to the next stage after the pull request. Ask the Step 9 question and wait.
- Report what the runs showed. If a run was not done, say so.
- No emoji.
