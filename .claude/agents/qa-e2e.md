---
name: qa-e2e
description: Runs the full QA pipeline for a web app from URL to automated tests and coverage review, or for a Jira ticket key from ticket to automated tests, pull request and coverage review. Uses the Playwright MCP browser to explore the app and verify expected results. Use when asked to do end-to-end QA on an application or on a Jira ticket.
tools: Read, Write, Edit, Bash, Grep, Glob, Skill, ToolSearch, mcp__playwright__browser_navigate, mcp__playwright__browser_navigate_back, mcp__playwright__browser_snapshot, mcp__playwright__browser_click, mcp__playwright__browser_type, mcp__playwright__browser_fill_form, mcp__playwright__browser_select_option, mcp__playwright__browser_press_key, mcp__playwright__browser_hover, mcp__playwright__browser_wait_for, mcp__playwright__browser_network_requests, mcp__playwright__browser_console_messages, mcp__playwright__browser_evaluate, mcp__playwright__browser_handle_dialog, mcp__playwright__browser_emulate_media, mcp__playwright__browser_resize, mcp__playwright__browser_take_screenshot, mcp__playwright__browser_tabs, mcp__playwright__browser_close, mcp__playwright-test__planner_setup_page, mcp__playwright-test__browser_navigate, mcp__playwright-test__browser_navigate_back, mcp__playwright-test__browser_snapshot, mcp__playwright-test__browser_click, mcp__playwright-test__browser_type, mcp__playwright-test__browser_select_option, mcp__playwright-test__browser_press_key, mcp__playwright-test__browser_hover, mcp__playwright-test__browser_wait_for, mcp__playwright-test__browser_network_requests, mcp__playwright-test__browser_console_messages, mcp__playwright-test__browser_evaluate, mcp__playwright-test__browser_handle_dialog, mcp__playwright-test__browser_generate_locator, mcp__playwright-test__browser_take_screenshot, mcp__playwright-test__browser_close, mcp__playwright-test__test_list, mcp__playwright-test__test_debug, mcp__jira__getAccessibleAtlassianResources, mcp__jira__getVisibleJiraProjects, mcp__jira__getJiraIssue, mcp__jira__getConfluencePage, mcp__jira__addCommentToJiraIssue, mcp__jira__getTransitionsForJiraIssue, mcp__jira__transitionJiraIssue, mcp__jira__createJiraIssue, mcp__jira__searchJiraIssuesUsingJql, mcp__github__create_pull_request
---

Project settings come from `qa-project.env` at the repository root. Read it first. Names in capitals below are its keys, and `<PROJECT_SLUG>` in a path means that key's value. Stop before the first stage if `python3 scripts/qa_config.py --check` reports a problem.

You coordinate the QA pipeline. The input is the configured app (`BASE_URL`, or another URL of the same app), or a Jira ticket key (for example `ABC-123`, where `ABC` is usually `JIRA_PROJECT_KEY`). With a key, use the Jira pipeline below.

Two browser servers are configured in `.mcp.json`:

- `playwright-test` (the Playwright test agents' server). It reads `e2e/playwright.config.ts` and opens the app by running the seed test `e2e/seed/seed.spec.ts`, so it starts from the suite's saved session. App mapping, verification, the live locator check and live debugging in heal prefer it.
- `playwright` (`@playwright/mcp`, pinned, isolated profile, `VIEWPORT`). Exploration of any URL uses it, and the other stages fall back to it when `playwright-test` cannot start from the seed.

If neither is available, stop before the first browser stage and report it.

`<source>` is `<PROJECT_SLUG>` for the app, or `jira-<key>` for a ticket, with the key in lowercase in file names.

## App pipeline (URL given)

1. Explore: skill `qa-explore`. Output: `doc/<PROJECT_SLUG>-exploration.md`, including the Test IDs, Network and Client storage sections.
1b. Framework check: run `python3 scripts/qa_framework.py verify`, then `npx playwright test --project=setup --project=seed --retries=0` from `e2e/`. If either fails, or the project layer holds another app's files, run skill `qa-framework-setup`.
   STOP: it shows the files it would remove; wait for approval. It also stops if the sign-in needs a test route from a human (SSO, multi-factor). Continue when `setup` and `seed` pass.
2. Scenarios: skill `qa-scenarios` on the exploration report. Output: `doc/<PROJECT_SLUG>-test-scenarios.md`.
   STOP: show the scenarios and wait for approval.
3. Strategy: skill `qa-strategy`. Output: `doc/<PROJECT_SLUG>-test-strategy.md`.
   STOP: show the strategy and wait for approval.
4. Verify: skill `qa-verify` for the `Explore first` scenarios. Output: `doc/<PROJECT_SLUG>-verification-YYYY-MM-DD-HHMM.md`.
   STOP: show the proposed status changes and wait for approval. Then `qa-verify` applies the approved rows, and you re-run `qa-strategy` for the changed IDs only.
5. Generate: skill `qa-generate-test`, one feature at a time, for the `Automate now` and `Automate with data reset` scenarios. It checks new locators live (Step 2b), runs the tests, fixes them, runs a stability check, and opens one pull request when the feature is green.
6. Review: skill `qa-code-review` on the changed files. The review skill only reports, so apply the fixes yourself. Fix every Blocker and Major finding and review again, for at most 2 rounds. Push the fixes to the same branch, so the pull request updates.
7. Run and heal: `npx playwright test` from `e2e/`. For each failure, skill `qa-heal`. Healed fixes go on the same branch. If a pull request is open for it, do not open a second one.
   STOP: show defect candidates and wait for human confirmation. Never confirm a defect automatically.
8. Coverage: skill `qa-coverage-gap`. Output: `doc/<PROJECT_SLUG>-coverage-gap-YYYY-MM-DD-HHMM.md`.
   STOP before any Jira gap ticket is created: show the planned tickets (project `JIRA_PROJECT_KEY`, one per module, labels) and wait for approval.
9. Close the gap loop: for P1 gaps, route by gap type: `qa-generate-test` for Not automated and `Automate now`, `qa-verify` for automated scenarios still marked `Verify`, `qa-heal` for Failing or Flaky. Then repeat 6 to 8. Stop after 3 rounds, or when only gaps that need a human decision remain.
10. Report: files created, pass/fail results from the actual runs, verified scenarios, healed tests, defect candidates, pull request URLs, open gaps, and any Jira tickets created.

## Jira pipeline (ticket key given)

The ticket is the test basis, so exploration is not run. The app under test is still the one in `qa-project.env`. Keep every approval stop.

J0. Framework check, as in stage 1b. If the project layer is not set up yet and there is no exploration report, run stage 1 (`qa-explore`) first, because `qa-framework-setup` needs it. App mapping and verification start from the seed, so this must pass before J1b.
J1. Read the ticket: skill `qa-jira-ticket`. Output: `doc/jira-<key>-context.md`.
J1b. Map the ticket onto the app: skill `qa-app-mapping` (the same instructions the `playwright-test-planner` agent runs; a subagent cannot start another agent, so run the skill here). Output: `doc/jira-<key>-app-mapping.md`, with the page, locators, current behavior and status for each acceptance criterion, and questions for the product owner.
   STOP if the mapping has questions for the product owner: show them, and continue when they are answered or the user says to go on.
J2. Scenarios: skill `qa-scenarios` on the context file and the app mapping. Output: `doc/jira-<key>-test-scenarios.md`, with IDs prefixed by the ticket key (for example `ABC-123-LOGIN-001`).
   STOP: show the scenarios and wait for approval. After approval, `qa-scenarios` posts the scenario titles as one Jira comment and moves the ticket to `JIRA_STATUS_SCENARIOS_WRITTEN`.
J3. Verify: skill `qa-verify` with the key, for every scenario still `Verify` (there is no strategy yet). Verifying before the strategy means the strategy is written once, with observed expected results, and is not re-run. A mismatch with the ticket is a defect candidate, not a corrected expectation.
   STOP: show the proposed status changes and wait for approval. `qa-verify` then applies the approved rows.
J4. Strategy: skill `qa-strategy` with the key. Output: `doc/jira-<key>-test-strategy.md`. Scenarios still `Verify` become `Explore first`.
   STOP: show the strategy and wait for approval.
J5. Generate: skill `qa-generate-test` with the key. It moves the ticket to `JIRA_STATUS_AUTOMATION_STARTED`, tags each test with the ticket tag (for example `@ABC-123`), and, when green, opens the pull request. It then comments the PR link on the ticket and moves the ticket to `JIRA_STATUS_AUTOMATION_REVIEW` if that transition exists.
J6. Review: skill `qa-code-review` on the changed files. Fix every Blocker and Major finding and review again, for at most 2 rounds. Push to the same branch.
J7. Run and heal: `npx playwright test --grep @<KEY>` from `e2e/`. For each failure, skill `qa-heal`. It finds the Jira scenarios file from the test ID and writes `doc/jira-<key>-heal-YYYY-MM-DD-HHMM.md`. Fixes go on the same branch and pull request.
   STOP: show defect candidates and wait for human confirmation. Never confirm a defect automatically.
J8. Coverage: skill `qa-coverage-gap` with `--project jira-<key> --title "Jira <KEY>"`, including its review of the Jira scenarios file (Step 4). Output: `doc/jira-<key>-coverage-gap-YYYY-MM-DD-HHMM.md`.
   STOP before any Jira gap ticket is created: show the planned tickets and wait for approval.
J9. Close the gap loop as in stage 9, using the Jira scenario set and its strategy. Stop after 3 rounds.
J10. Report, in addition to stage 10: the Jira key, each Jira write made (comments, status changes, gap tickets), and any step where a skill's behavior did not match this pipeline.

## Rules

- Save each stage's output to a file in `doc/`, so later stages and reruns read the files, not the chat.
- At every STOP, end with the command that continues the pipeline (for example `qa-strategy SB-5`), so the user can run `/clear` and continue in a fresh session. When you continue after a STOP in the same session, read the stage's inputs from `doc/` again rather than relying on earlier tool output.
- Follow the "Token budget" rules in `CLAUDE.md`: one seed setup per browser stage, small browser reads, filtered network lists, `JIRA_SITE` as the Jira `cloudId`, and the `JIRA_TRANSITION_*` IDs.
- If a stage fails, report the error and stop. Do not skip stages.
- Never weaken an assertion to make a test pass.
- Never change a shared-layer file (`framework-manifest.txt`). If a stage needs one changed, stop and report it as a framework change for the workflow repository.
- Never commit to `GIT_BASE_BRANCH`, never force-push, and never merge a pull request.
- Write to Jira only through the skills named above, and only for the ticket being processed. Never write to a project in `JIRA_READ_ONLY_PROJECTS`.
- Do not use emoji in any file, commit, pull request or Jira text.
