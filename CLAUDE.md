# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

This is an AI-assisted QA workflow. It explores a web application, designs test scenarios, selects which scenarios to automate, writes Playwright tests, reviews them, runs them, repairs failures, and tracks coverage gaps.

The workflow is project-agnostic. Everything that names a project (app URL, test user, viewport, Jira site and project, workflow status names, git base branch) is in `qa-project.env` at the repository root. Read it at the start of every stage. In this file and in the skills, names in capitals (`PROJECT_SLUG`, `BASE_URL`, `JIRA_PROJECT_KEY`, ...) are its keys, and `<PROJECT_SLUG>` in a path means that key's value. `python3 scripts/qa_config.py` prints the settings (secrets masked) and `--check` validates them.

The facts about the current app are in `PROJECT.md`, imported at the end of this file. This repository contains no application code.

A Jira ticket key (for example `ABC-123`, in project `JIRA_PROJECT_KEY`) can replace exploration as the test basis. Its acceptance criteria then drive the scenarios.

## Project configuration

- `qa-project.env` (committed): the project settings. Plain `KEY=value` lines, no quotes or inline comments. No real secrets.
- `e2e/.env` (git-ignored, from `e2e/.env.example`): local overrides and secrets. Environment variables win over both; a blank value falls through to the next source.
- Readers: `e2e/env/config.ts` (the suite), `scripts/qa_config.py` (coverage script, CI, browser sessions), and the skills and agents.
- `VIEWPORT` is read from this file whenever `scripts/qa_browser.py start` opens a browser session, so changing it needs no sync and no restart.
- To point the workflow at another project, follow "Adopting for a new project" in `README.md`; the `qa-framework-setup` skill does the e2e part.

## Shared layer and project layer

- The shared layer is every path in `framework-manifest.txt`: skills, agents, CI, scripts, this file, and the e2e framework (`env/`, `auth/`, `seed/`, `fixtures/framework.ts`, `pages/base/`, `api/AppStateApi.ts`, the shared utils, the config files). It is the same in every project, maintained in the workflow repository, and pulled in with `python3 scripts/qa_framework.py sync <remote>`. Never change it in a project branch. If a fix needs it, stop and report a framework change.
- The project layer is everything else: `qa-project.env`, `PROJECT.md`, `doc/`, and in `e2e/` the page classes, `fixtures/index.ts`, `testData/`, project `api/` and `utils/` files, specs and `scripts/capture/`.
- The framework relies on these project adapters: `pages/LoginPage.ts` with `goto()` and `signIn(username, password)`; `fixtures/index.ts` extending `./framework` with a `loginPage` fixture and exporting `test` and `expect`; `testData` exporting `USERS` and `SESSION_USERS` (roles the auth setup signs in, including `standard`, or empty for an app without sign-in). `python3 scripts/qa_framework.py verify` checks them.
- `qa-framework-setup` builds the adapters for a new project. `python3 scripts/qa_framework.py files --project` lists the project layer, and `changed` lists shared files changed on the current branch.

## Repository layout

- `.claude/skills/`: one skill per workflow stage (see below).
- `.claude/agents/qa-e2e.md`: the `qa-e2e` agent. It runs the stages in order, or the Jira branch when a ticket key is given.
- `.claude/agents/playwright-test-planner.md`: the Playwright test planner, customized for Jira requirement analysis. It runs the `qa-app-mapping` skill. The stock Playwright generator and healer agents are not installed (see Browser).
- `doc/`: stage outputs. Files are named by source (see Naming).
- `e2e/`: the Playwright + TypeScript package, with its own `package.json`, config and README.
- `.github/workflows/`: `e2e.yml` (test runs) and `qa-heal.yml` (automated repair).
- `qa-project.env`: the project settings (see above). `scripts/qa_config.py` reads and checks them.
- `PROJECT.md`: facts about the current app. `framework-manifest.txt`: the shared-layer paths; `scripts/qa_framework.py` verifies, lists and syncs them.
- `.mcp.json`: MCP servers `jira` (Atlassian) and `github`. The browser is the Playwright CLI (`scripts/pwcli`, `scripts/qa_browser.py`), not an MCP server.

## Workflow stages and skills

| Stage | Skill | Output |
|---|---|---|
| Explore the app | `qa-explore` | `doc/<PROJECT_SLUG>-exploration.md`, with Test IDs, Network, Client storage and Console sections. Markdown only; no JSON site map is produced. |
| Set up the e2e project layer (new project, or `verify` fails) | `qa-framework-setup` | Sign-in adapter, roles, project fixtures and test data, `PROJECT.md`; the `setup` and `seed` projects green |
| Read a Jira ticket | `qa-jira-ticket` | `doc/jira-<KEY>-context.md` |
| Map the ticket onto the app | `qa-app-mapping` (`playwright-test-planner` agent) | `doc/jira-<key>-app-mapping.md` |
| Write scenarios | `qa-scenarios` | `doc/<source>-test-scenarios.md` |
| Choose a strategy | `qa-strategy` | `doc/<source>-test-strategy.md` |
| Verify expected results | `qa-verify` | `doc/<source>-verification-YYYY-MM-DD-HHMM.md`, then approved status updates in the scenarios file |
| Generate and run tests | `qa-generate-test` | Spec in `e2e/tests/features/<area>/`, locators in `e2e/pages/` |
| Review code | `qa-code-review` | Findings, reported only |
| Heal failing tests | `qa-heal` | `doc/<source>-heal-YYYY-MM-DD-HHMM.md` |
| Check coverage | `qa-coverage-gap` | `doc/<source>-coverage-gap-YYYY-MM-DD-HHMM.md`, Jira gap tickets |

Naming: `<source>` is `<PROJECT_SLUG>` for the app, or `jira-<key>` for a ticket, with the key in lowercase in file names.

Approval stops: a human approves the scenarios, the strategy, the verification status changes, every defect candidate, every heal pull request, and any Jira gap tickets before they are created. Never confirm a defect automatically.

`Verify` scenarios are not automated until `qa-verify` has observed them in the live app. For a Jira ticket, `qa-verify` runs right after `qa-scenarios`, before `qa-strategy`, so the strategy is written once. For the app, `qa-strategy` marks them `Explore first` and is re-run for the changed IDs after verification.

## Browser

- The workflow's browser is the Playwright CLI (`@playwright/cli`, installed by `npm ci` in `e2e/`), run through Bash. It uses the suite's own browser engine and needs no MCP server and no tool loading. Two scripts wrap it:
  - `python3 scripts/qa_browser.py start` opens a session named `qa` at the suite's viewport (`VIEWPORT`), signed in as the standard user from `e2e/.auth/standard.json`, on `HOME_PATH`. That file is written by the `setup` project, and the script runs `setup` itself when the file is missing or expired. `--signed-out` starts at `BASE_URL` with no saved session, `--url` starts on another page, `--role` loads another saved role, and `stop` closes the session.
  - `scripts/pwcli -s=qa <command>` runs one CLI command from the repository root. A failed command prints `### Error` and still exits 0, so read the output.
- A target is a snapshot ref, a CSS selector, or a locator such as `"getByTestId('review-bill-btn')"`. `find` and `--raw eval` return small results, and `snapshot [target]` returns a page or a region. Each browser skill lists the commands it uses.
- Live debugging of a failing test: `npx playwright test --debug=cli` pauses the test and prints a session name, `scripts/pwcli attach <session>` attaches to it, and `pause-at <file>:<line>` stops at the failing line with the live page open (see `qa-heal`).
- Of the Playwright test agents, only the planner is used, customized for Jira analysis; it runs `qa-app-mapping`. The stock generator writes locators into specs and imports `@playwright/test`, and the stock healer edits expected values, widens matchers and adds `test.fixme()`. Both break the rules here, so their jobs are done inside `qa-generate-test` and `qa-heal` instead. Do not run `npx playwright init-agents` in this repository: it overwrites `.mcp.json` and the customized planner.
- The `seed` project runs one setup-only test with no scenario ID or assertion. It is a session check, and it is excluded from code review and coverage.
- Use Claude in Chrome only when the user asks for it. It runs in the user's own browser with their sign-ins.
- The `browser-use` plugin is turned off in `.claude/settings.json`. Do not turn it back on for this workflow.
- Start each check from the seed state. For the standard user (`STANDARD_USERNAME`), start the session once and, between scenarios, restore a copy of the `CLIENT_STATE_KEY` value saved right after the start (see `qa-verify`), or start again. For another role, start `--signed-out` and sign in through the login page with a published test user.
- CI has no live browser step. Skills that use the browser skip the live step there and rely on traces and `error-context.md`.

## Token budget

The stages hand off through the files in `doc/`, never through the chat, so a stage does not need the conversation before it.

- Run each stage in a fresh session: `/clear`, then name the stage and the source (for example `qa-strategy SB-5`). In one long session, run `/compact` at each approval stop. Every skill reads its inputs from `doc/` and the code.
- Keep browser output small: read values with one `--raw eval` or `run-code` instead of new full-page snapshots, use `find` before `snapshot`, snapshot a region with a root selector, filter `requests` to the app's own requests, and do not reopen the snapshot files that actions link to. The browser skills spell this out.
- Jira: pass `JIRA_SITE` as the `cloudId`, and set the `JIRA_TRANSITION_*` IDs in `qa-project.env` so a status move is one call.
- Models: `qa-jira-ticket`, `qa-strategy` and `qa-coverage-gap` follow fixed rules and run on `sonnet` (set in their frontmatter). Scenario design, app mapping, verification, test generation, healing and code review use the session's model.
- Documents: scenarios files link to the shared legend (`.claude/skills/qa-scenarios/legend.md`) instead of copying it, and the strategy keeps one decisions table instead of per-suite tables.

## Commands

Run these from `e2e/` (Node 22.18 or newer, required by the Allure 3 CLI; CI uses 22):

- `npm ci` (it also installs the Playwright CLI), then `npx playwright install chromium`: one-time setup. Settings come from `qa-project.env`, overridden by `e2e/.env` (copy `.env.example`) and environment variables. Without any override the suite runs against `BASE_URL` with the configured test user.
- `npm test`: run everything.
- `npm run test:smoke`, `npm run test:sanity`, `npm run test:feature`: one suite by tag (`@smoke`, `@sanity`, `@feature`).
- `npm run test:api`: the API project only.
- `npx playwright test --grep "LOGIN-001"`: one scenario by ID.
- `npx playwright test --grep @ABC-123`: one Jira ticket's tests.
- `npx playwright test tests/features/<area>/`: one feature folder.
- `npx playwright test --project=setup`: run only the sign-in setup. Use it when every UI test fails before starting (missing session file or failed sign-in).
- `npx playwright show-trace <trace.zip>`: open a failure's trace from `test-results/`.
- `npm run typecheck`, `npm run lint`: static checks.
- `npm run report`: open the last HTML report.
- `npm run test:allure`: run everything and build the Allure 3 report in `allure-report/`. `npm run allure:generate` builds it from the last run, `npm run allure:open` serves it. Settings are in `allurerc.mjs`.
- `npm run capture`: a one-off probe that finds selectors and observed values. It is not part of the suite.

Run the coverage gap check from the repository root:

```bash
python3 .claude/skills/qa-coverage-gap/scripts/coverage_gap.py   # --project defaults to PROJECT_SLUG
```

## Architecture (e2e/)

How a run works (`playwright.config.ts`):

- Projects: `setup` (`auth/auth.setup.ts`) signs in once per role in `SESSION_USERS` and saves `e2e/.auth/<role>.json`. `ui` (specs under `tests/features/` except `api/`) and `seed` depend on it and start from that session. `api` (`tests/features/api/`) has no browser session and uses the site origin as its base URL.
- Tests run one at a time (`workers: 1`, `fullyParallel: false`): the app's state may live in each browser context, and the reporters expect a stable order.
- CI retries once and forbids `test.only`. Traces, screenshots and video are kept only on failure.
- Reporters: list, HTML (`playwright-report/`) and JUnit (`test-results/junit.xml`). `qa-heal` and the coverage gap script read these outputs.
- `env/config.ts` is the only reader of `process.env`. It loads `e2e/.env` and `../qa-project.env`, and fails fast when a required key is missing. It adds a trailing slash to the base URL, so page routes are relative (`'dashboard'`, not `'/dashboard'`).
- Dependencies point downward: tests use fixtures, fixtures use pages and APIs, pages use utils and test data.

Folders:

- `auth/`: the sign-in setup. `roles.ts` names the session files (`sessionFile(role)`, `STORAGE_STATE.standard`) and exports `EMPTY_STORAGE_STATE` for tests that must start signed out.
- `fixtures/`: `framework.ts` (shared) provides `appState`; `index.ts` (project) extends it with page objects and API clients, and may replace `appState` with a subclass. Specs import `test` and `expect` from `fixtures/index.ts`, never from `@playwright/test`.
- `pages/`: one class per page, with locators and actions only. Shared pieces are in `pages/components/`.
- `api/`: one class per real server endpoint, added as the exploration report's Network section shows them, and `AppStateApi.ts` (shared, fixture `appState`), which reads the app data held in `localStorage` under `CLIENT_STATE_KEY`. App-specific readers go in a project subclass (for SecureBank, `BankStateApi.ts`).
- `testData/`, `utils/`, `env/`: seeded values and messages, parsing helpers, and environment settings (`env/config.ts`).
- `tests/features/<area>/`: specs. Titles carry the scenario ID and legend tag. Tags select suites.
- `scripts/capture/`: probes used to find selectors and observed values.
- `seed/seed.spec.ts`: a session check (project `seed`). It opens `HOME_PATH` from the saved session, to confirm that the saved sign-in works. `qa-framework-setup` runs it.

## Facts that affect test code

App facts come from the exploration report (`doc/<PROJECT_SLUG>-exploration.md`): its Test IDs, Network and Client storage sections decide selectors, the API layer and state checks. The short list that changes how tests are written is in `PROJECT.md`.

## Test conventions

- Titles use the form `<ID> [<TAG>] <scenario title>`, for example `LOGIN-001 [POS] Sign in with the standard user lands on the dashboard`.
- Each test has exactly one suite tag (`@smoke`, `@sanity` or `@feature`), its module tag, and `@api`, `@security`, `@mutating` or `@defect-check` where they apply.
- Locators belong in page classes. Test data belongs in `testData/`. Assertions belong in the test body, written as web-first assertions.
- No selectors in specs, no `process.env` in specs, and no `waitForTimeout`. A fixed wait is allowed only with a comment that justifies it.
- Do not use `alert`, `confirm` or `prompt` dialogs.
- Use only the test users in `testData/users.ts`. Never use real credentials.
- A known defect is written with the correct expectation, tagged `@defect-check`, and wrapped in `test.fail(...)`. The test passes while the defect exists. When a `@defect-check` test fails, the defect is gone: remove `test.fail(...)` and update the scenario's status.
- Never weaken an assertion, widen a matcher, add a skip or retry, or change an expected result to match what the app does.
- Jira scenario IDs carry the ticket key, for example `ABC-123-LOGIN-001`, and their tests also carry the ticket tag, for example `@ABC-123`. Run one ticket's tests with `npx playwright test --grep @ABC-123`.
- Assign the API layer only to operations that make a real request (see the exploration report's Network section). Client-side rules are checked in the UI, reading state through the `appState` fixture.
- Before a commit, new or healed specs must pass `--repeat-each=3 --retries=0`.

## Git and pull requests

- The repository root is `integrated-qa-ai-workflow`. Run git from there.
- Stage only the files a run created or changed. Leave unrelated working-tree changes unstaged.
- Commit and push only when the generate or heal run is fully green. Then open a pull request against `GIT_BASE_BRANCH` with `gh pr create`.
- Never commit to `GIT_BASE_BRANCH`, never force-push, and never merge a pull request. A failing or stopped run leaves its changes uncommitted for review.
- Commit and pull request footers are the lines each skill specifies. No emoji.

## Jira

- Site: `JIRA_SITE`. The project the workflow writes to is `JIRA_PROJECT_KEY`. Never write to a project in `JIRA_READ_ONLY_PROJECTS`.
- The workflow writes to Jira in these places only:
  - `qa-scenarios`, after the scenarios are approved: one comment with the scenario titles, and a move to `JIRA_STATUS_SCENARIOS_WRITTEN`.
  - `qa-generate-test`: a move to `JIRA_STATUS_AUTOMATION_STARTED` before generating; after the pull request, one comment with its link and a move to `JIRA_STATUS_AUTOMATION_REVIEW` if that transition exists.
  A blank status key skips that move. When the matching `JIRA_TRANSITION_*` ID is set, the skill moves the ticket with it directly and checks the status it lands in.
  - `qa-coverage-gap`: one labelled `JIRA_GAP_ISSUE_TYPE` ticket per module with gaps (`qa-coverage-gap`, `qa-source-<source>`, `qa-module-<module>`), after approval. It comments on an open ticket with the same labels instead of creating a duplicate.
- The Atlassian MCP connection uses the deprecated v1 endpoint, which is removed on 2027-03-01. Replace the connector with `https://mcp.atlassian.com/v2/mcp`.

## CI

- Both workflows read `qa-project.env` (`e2e.yml` through the suite's config, `qa-heal.yml` through `scripts/qa_config.py --github-env`). Optional repository secrets `STANDARD_USERNAME` and `STANDARD_PASSWORD` override the test user. The `push` trigger names `main` literally, because GitHub does not allow expressions there.
- `e2e.yml` runs smoke on pull requests, sanity on pushes to `main`, and everything nightly at 03:00 UTC. A manual run lets you choose the suite (default `smoke`).
- On a pull request, `e2e.yml` also runs every spec file the pull request adds or changes, so new `@feature` and `@sanity` tests are run before merge. Their failure evidence goes to `test-results-changed/`.
- `qa-heal.yml` runs when an E2E run on `main` completes with a failure. It runs `qa-heal`, verifies the result, and opens a draft pull request for a human to review. It never pushes to `main`. It accepts heal reports for `<PROJECT_SLUG>` and Jira sources.
- `qa-heal.yml` needs the `ANTHROPIC_API_KEY` secret and the `QA_HEAL_ENABLED` variable set to `true`. Leave the variable unset to turn it off.

## Guardrail

Do not use emoji anywhere in this project: code, docs, skills, agents, commit messages, pull request text, and Jira tickets.

## Current project

@PROJECT.md
