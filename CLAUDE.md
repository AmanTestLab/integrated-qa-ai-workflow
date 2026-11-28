# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Purpose

This is an AI-assisted QA workflow. It explores a web application, designs test scenarios, selects which scenarios to automate, writes Playwright tests, reviews them, runs them, repairs failures, and tracks coverage gaps.

The application under test is the SecureBank demo at https://qaplayground.com/bank/. This repository contains no application code.

A Jira ticket key (for example `SB-123`) can replace exploration as the test basis. Its acceptance criteria then drive the scenarios.

## Repository layout

- `.claude/skills/`: one skill per workflow stage (see below).
- `.claude/agents/qa-e2e.md`: the `qa-e2e` agent. It runs the stages in order, or the Jira branch when a ticket key is given.
- `doc/`: stage outputs. Files are named by source (see Naming).
- `e2e/`: the Playwright + TypeScript package, with its own `package.json`, config and README.
- `.github/workflows/`: `e2e.yml` (test runs) and `qa-heal.yml` (automated repair).
- `.mcp.json`: MCP servers (Playwright, Atlassian Jira, GitHub).

## Workflow stages and skills

| Stage | Skill | Output |
|---|---|---|
| Explore the app | `qa-explore` | `doc/securebank-exploration.md`. Markdown only; no JSON site map is produced. |
| Read a Jira ticket | `qa-jira-ticket` | `doc/jira-<KEY>-context.md` |
| Write scenarios | `qa-scenarios` | `doc/<source>-test-scenarios.md` |
| Choose a strategy | `qa-strategy` | `doc/<source>-test-strategy.md` |
| Generate and run tests | `qa-generate-test` | Spec in `e2e/tests/features/<area>/`, locators in `e2e/pages/` |
| Review code | `qa-code-review` | Findings, reported only |
| Heal failing tests | `qa-heal` | `doc/<source>-heal-YYYY-MM-DD-HHMM.md` |
| Check coverage | `qa-coverage-gap` | `doc/<source>-coverage-gap-YYYY-MM-DD-HHMM.md`, Jira gap tickets |

Naming: `<source>` is `securebank` for the app, or `jira-<key>` for a ticket, with the key in lowercase in file names.

Approval stops: a human approves the scenarios, the strategy, every defect candidate, every heal pull request, and any Jira gap tickets before they are created. Never confirm a defect automatically.

Known limit: `qa-heal` and `qa-coverage-gap` default to SecureBank paths. For a Jira source, pass the Jira scenarios file and the `jira-<key>` project name, as the `qa-e2e` agent does.

## Commands

Run these from `e2e/`:

- `npm ci`, then `npx playwright install chromium`: one-time setup.
- `npm test`: run everything.
- `npm run test:smoke`, `npm run test:sanity`, `npm run test:feature`: one suite by tag (`@smoke`, `@sanity`, `@feature`).
- `npm run test:api`: the API project only.
- `npx playwright test --grep "LOGIN-001"`: one scenario by ID.
- `npx playwright test tests/features/<area>/`: one feature folder.
- `npm run typecheck`, `npm run lint`: static checks.
- `npm run report`: open the last HTML report.
- `npm run capture`: a one-off probe that finds selectors and observed values. It is not part of the suite.

Run the coverage gap check from the repository root:

```bash
python3 .claude/skills/qa-coverage-gap/scripts/coverage_gap.py --project securebank
```

## Architecture (e2e/)

- `auth/`: a setup project signs in once and saves a session file. `roles.ts` holds the test roles.
- `fixtures/`: `test` is extended with page objects and API clients. Specs import `test` and `expect` from here, never from `@playwright/test`.
- `pages/`: one class per page, with locators and actions only. Shared pieces are in `pages/components/`.
- `api/`: `ApiClient.ts`, `SessionApi.ts` (the only server endpoint) and `BankStateApi.ts` (reads the bank data held in `localStorage`, key `bank-app-v4`).
- `testData/`, `utils/`, `env/`: seeded values and messages, parsing helpers, and environment settings (`env/config.ts`).
- `tests/features/<area>/`: specs. Titles carry the scenario ID and legend tag. Tags select suites.
- `scripts/capture/`: probes used to find selectors and observed values.

## Facts that affect test code

- The app keeps all its data in the browser (`localStorage`), not on a server. Its only API call is the session check.
- The app exposes `data-testid` attributes on most controls. Prefer them.
- Each test context starts from the saved seed session, so balances can be asserted exactly.

## Test conventions

- Titles use the form `<ID> [<TAG>] <scenario title>`, for example `LOGIN-001 [POS] Sign in with standard_user lands on the dashboard`.
- Each test has exactly one suite tag (`@smoke`, `@sanity` or `@feature`), its module tag, and `@security`, `@mutating` or `@defect-check` where they apply.
- Locators belong in page classes. Test data belongs in `testData/`. Assertions belong in the test body, written as web-first assertions.
- No selectors in specs, no `process.env` in specs, and no `waitForTimeout`. A fixed wait is allowed only with a comment that justifies it.
- Do not use `alert`, `confirm` or `prompt` dialogs.
- Use only the test users in `testData/users.ts`. Never use real credentials.
- A known defect is written with the correct expectation, tagged `@defect-check`, and wrapped in `test.fail(...)`. The test passes while the defect exists.
- Never weaken an assertion, widen a matcher, add a skip or retry, or change an expected result to match what the app does.
- A Jira scenario ID must not collide with a SecureBank ID for a different behavior. Rename the Jira ID in its file.

## Git and pull requests

- The repository root is `integrated-qa-ai-workflow`. Run git from there.
- Stage only the files a run created or changed. Leave unrelated working-tree changes unstaged.
- Commit and push only when the generate or heal run is fully green. Then open a pull request against `main` with `gh pr create`.
- Never commit to `main`, never force-push, and never merge a pull request. A failing or stopped run leaves its changes uncommitted for review.
- Commit and pull request footers are the lines each skill specifies. No emoji.

## Jira

- Site: `amantestlab16.atlassian.net`. The project for this workflow is `SB` (Secure_Bank). `SAM1` is an example project; do not write to it.
- The workflow writes to Jira in three places only:
  - `qa-scenarios`: one comment with the scenario titles, and a move to `TC Creation In Progress`.
  - `qa-generate-test`: a move to `Automation In Progress`.
  - `qa-coverage-gap`: one labelled Task per module with gaps (`qa-coverage-gap`, `qa-source-<source>`, `qa-module-<module>`), after approval. It comments on an open ticket with the same labels instead of creating a duplicate.
- The Atlassian MCP connection uses the deprecated v1 endpoint, which is removed on 2027-03-01. Replace the connector with `https://mcp.atlassian.com/v2/mcp`.

## CI

- `e2e.yml` runs smoke on pull requests, sanity on pushes to `main`, and everything nightly at 03:00 UTC. A manual run lets you choose the suite (default `smoke`).
- `qa-heal.yml` runs when an E2E run on `main` completes with a failure. It runs `qa-heal`, verifies the result, and opens a draft pull request for a human to review. It never pushes to `main`.
- `qa-heal.yml` needs the `ANTHROPIC_API_KEY` secret and the `QA_HEAL_ENABLED` variable set to `true`. Leave the variable unset to turn it off.

## Guardrail

Do not use emoji anywhere in this project: code, docs, skills, agents, commit messages, pull request text, and Jira tickets.
