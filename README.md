# integrated-qa-ai-workflow

An AI-assisted QA workflow that takes a web application, or a Jira ticket, to a reviewed and running set of Playwright tests. Each stage is a skill that Claude Code, Cursor and OpenCode all load, and GitHub Actions runs the suite and can propose repairs.

The workflow is project-agnostic. The application, test user, Jira project and git settings are in one file, `qa-project.env`. The skills, agents, test framework and CI pipelines all read it.

## Workflow

| Stage | Skill | Output |
|---|---|---|
| Explore the app | `qa-explore` | `doc/<PROJECT_SLUG>-exploration.md` |
| Set up the e2e project layer | `qa-framework-setup` | Sign-in adapter, roles, fixtures, `PROJECT.md`, a pull request |
| Read a Jira ticket | `qa-jira-ticket` | `doc/jira-<key>-context.md` |
| Map the ticket onto the app | `qa-app-mapping` skill | `doc/jira-<key>-app-mapping.md` |
| Write scenarios | `qa-scenarios` | `doc/<source>-test-scenarios.md` |
| Choose a strategy | `qa-strategy` | `doc/<source>-test-strategy.md` |
| Verify expected results live | `qa-verify` | `doc/<source>-verification-*.md` |
| Generate, run and fix tests | `qa-generate-test` | Specs in `e2e/tests/features/`, a pull request |
| Review the code | `qa-code-review` | Findings |
| Heal failing tests | `qa-heal` | `doc/<source>-heal-*.md`, a pull request |
| Check coverage | `qa-coverage-gap` | `doc/<source>-coverage-gap-*.md`, Jira gap tickets |

`<source>` is `PROJECT_SLUG` for the app, or `jira-<key>` for a ticket. Humans approve the scenarios, the strategy, verification changes, defect candidates, every pull request and any Jira gap tickets.

Run the whole pipeline with the `qa-e2e` skill: give it the app (`BASE_URL`) or a Jira key. Use the `qa-e2e` agent in Claude Code, Cursor or OpenCode.

## Tool setup

The skills are in `.claude/skills/`. Claude Code, Cursor and OpenCode all discover that folder, so there is one copy. Agents are in `.claude/agents/` (Claude Code and Cursor); OpenCode reads `.opencode/agents/`, generated from them with `python3 scripts/qa_agents_sync.py` (`--check` verifies it is current). Repository guidance is in `AGENTS.md` and `CLAUDE.md`.

| Tool | Instructions | Skills | Agents | MCP servers |
|---|---|---|---|---|
| Claude Code | `CLAUDE.md` | `.claude/skills/` | `.claude/agents/` | `.mcp.json` |
| Cursor | `AGENTS.md` | `.claude/skills/` | `.claude/agents/` | `.cursor/mcp.json` |
| OpenCode | `AGENTS.md` | `.claude/skills/` | `.opencode/agents/` | `opencode.json` |

Install Node.js 22 and run `cd e2e && npm ci` so the Playwright CLI and the suite's browser are installed. Set `GITHUB_PERSONAL_ACCESS_TOKEN` in the environment the tool starts from, and sign in to Atlassian for `jira` (in OpenCode, `opencode mcp auth jira`). Review MCP write permissions before using skills that post to Jira or create pull requests. Credentials are not committed.

The browser stages use the Playwright CLI, not an MCP server, in every tool. `python3 scripts/qa_browser.py start` opens a session at the suite's viewport, signed in from the saved session `e2e/.auth/standard.json` (it runs the `setup` project when that file is missing or expired), and `scripts/pwcli -s=qa <command>` drives it. The CLI is installed with `cd e2e && npm ci`.

## Project configuration: `qa-project.env`

| Key | Purpose |
|---|---|
| `PROJECT_NAME`, `PROJECT_SLUG` | Display name, and the prefix of `doc/` file names |
| `BASE_URL`, `LOGIN_PATH`, `HOME_PATH` | App under test, its sign-in page, and the page a signed-in user lands on |
| `VIEWPORT` | Browser size for the suite and the CLI browser sessions |
| `STANDARD_USERNAME`, `STANDARD_PASSWORD` | Test user for the sign-in setup (put real ones in `e2e/.env` and CI secrets, not here) |
| `CLIENT_STATE_KEY` | `localStorage` key holding the app's data, if any (read by the `appState` fixture) |
| `GIT_BASE_BRANCH` | Branch pull requests target |
| `JIRA_SITE`, `JIRA_PROJECT_KEY`, `JIRA_READ_ONLY_PROJECTS` | Atlassian site, the project the workflow writes to, projects it must never write to |
| `JIRA_STATUS_*`, `JIRA_GAP_ISSUE_TYPE` | Ticket statuses the workflow moves to (blank to skip), and the gap ticket type |
| `JIRA_TRANSITION_*` | Optional transition IDs for those moves. Set them to skip the transition lookup (one Jira call per move instead of two) |

Precedence: environment variables, then `e2e/.env` (git-ignored), then `qa-project.env`. A blank value falls through to the next source.

```bash
python3 scripts/qa_config.py            # show the settings (secrets masked)
python3 scripts/qa_config.py --check    # validate them
python3 scripts/qa_browser.py start     # open the CLI browser session (python3 scripts/qa_browser.py stop closes it)
```

## Shared layer and project layer

Every path in `framework-manifest.txt` is the shared layer: skills, agents and instructions, CI, scripts, and the e2e framework (`env/`, `auth/`, `seed/`, `fixtures/framework.ts`, `pages/base/`, `api/AppStateApi.ts`, shared utils, config files). It is the same in every project. Everything else is the project layer: `qa-project.env`, `PROJECT.md`, `doc/`, and the e2e page classes, `fixtures/index.ts`, test data and specs.

```bash
python3 scripts/qa_framework.py verify            # shared layer present, project adapters meet the contract
python3 scripts/qa_framework.py files --project   # list the project layer
python3 scripts/qa_framework.py changed           # shared files changed on this branch (should be none)
python3 scripts/qa_framework.py sync upstream     # pull shared-layer updates from the workflow repository
```

The framework needs three project adapters, which `qa-framework-setup` writes: `pages/LoginPage.ts` (`goto()`, `signIn()`), `fixtures/index.ts` (extends `./framework`, adds `loginPage`), and `USERS` and `SESSION_USERS` in `testData/`.

## Adopting for a new project

1. Create the project repository from this one (copy or GitHub template). Add this workflow repository as a remote named `upstream`, so framework updates can be pulled later.
2. Edit `qa-project.env`: name, slug, URLs, viewport, Jira site and project, status names, base branch. Leave real passwords blank there and set them in `e2e/.env`. Run `python3 scripts/qa_config.py --check`.
3. Explore the new app with `qa-explore`. The report records its routes, sign-in, roles, test IDs, network calls and storage.
4. Run `qa-framework-setup`. It lists the previous project's files for your approval and removes them, writes the sign-in adapter, roles, project fixtures, test data and `PROJECT.md` from the exploration report, and iterates until the `setup` and `seed` projects pass. Then it opens a pull request.
5. Continue with the pipeline (`qa-scenarios`, `qa-strategy`, `qa-verify`, `qa-generate-test`), or run the `qa-e2e` skill, which does these stages with approval stops.
6. In GitHub: add `ANTHROPIC_API_KEY`, set `QA_HEAL_ENABLED=true` to turn on automated healing, add `STANDARD_USERNAME` and `STANDARD_PASSWORD` secrets if the test user is not public, and allow Actions to create pull requests. If the base branch is not `main`, change the `push` trigger in `.github/workflows/e2e.yml`.
7. Connect the Jira and GitHub MCP servers: `.mcp.json` (Claude Code), `.cursor/mcp.json` (Cursor), `opencode.json` (OpenCode). Sign in to Atlassian for `jira` and set `GITHUB_PERSONAL_ACCESS_TOKEN` for `github`.

## Updating the framework

Improve the shared layer in the workflow repository, never in a project branch (`qa-code-review` reports shared-file changes). In each project, run `python3 scripts/qa_framework.py sync upstream` on a new branch. It copies the shared layer only, never commits, and refuses while shared files have uncommitted changes. Then run `npm ci`, the typecheck and the suite from `e2e/`, plus `qa_framework.py verify`, and open a pull request titled `chore(framework): sync`.

## Repository layout

- `qa-project.env`, `scripts/qa_config.py`: project settings and their reader.
- `PROJECT.md`: facts about the current app (referenced by `AGENTS.md` and `CLAUDE.md`).
- `framework-manifest.txt`, `scripts/qa_framework.py`: the shared-layer paths, and verify, list and sync commands.
- `.claude/skills/`, `.claude/agents/`: workflow stages and the `qa-e2e` pipeline agent, read by Claude Code, Cursor and OpenCode.
- `.opencode/agents/`: OpenCode copies of the agents (`scripts/qa_agents_sync.py`).
- `.mcp.json`, `.cursor/mcp.json`, `opencode.json`: MCP server definitions per tool.
- `e2e/`: the Playwright + TypeScript suite (see `e2e/README.md`).
- `doc/`: stage outputs for the current project.
- `.github/workflows/`: `e2e.yml` runs the suites; `qa-heal.yml` heals failures on the base branch and opens a draft pull request.

The current app is described in `PROJECT.md`. See `AGENTS.md` for the rules every tool follows and `CLAUDE.md` for the stage details.

## License

MIT. See [LICENSE](LICENSE).
