# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Current state

The Playwright + TypeScript E2E framework lives in `e2e/` (its own package, with its own `package.json`, config, and README). The app under test is the SecureBank demo at https://qaplayground.com/bank/. There is no application code in this repo.

## Commands

Run these from `e2e/`:

- `npm ci` then `npx playwright install chromium`: one-time setup
- `npm run test:smoke`, `npm run test:sanity`, `npm run test:feature`: run one suite (tags `@smoke`, `@sanity`, `@feature`)
- `npm test`: run everything
- `npx playwright test --grep "LOGIN-001"`: run one scenario by its ID
- `npm run typecheck`, `npm run lint`: static checks
- `npm run report`: open the last HTML report

## Architecture (e2e/)

- `auth/`: a setup project signs in once and saves a session file; UI tests start from it.
- `fixtures/`: `test` is extended with page objects and API clients. Specs import `test` from here.
- `pages/`: one class per page, locators and actions only. Shared pieces are in `pages/components/`.
- `api/`: `SessionApi` (the only server endpoint) and `BankStateApi` (reads the bank data held in `localStorage`, key `bank-app-v4`).
- `testData/`, `utils/`, `env/`: seeded values and messages, parsing helpers, and environment settings.
- `tests/features/<area>/`: specs. Titles carry the scenario ID and legend tag; tags select suites. `@defect-check` tests use `test.fail(...)` and pass while a known defect exists.
- `scripts/capture/`: one-off probes used to find selectors and observed values. They are not part of the suite.

## Facts that affect test code

- The app keeps all its data in the browser (`localStorage`), not on a server. Its only API call is the session check.
- The app exposes `data-testid` attributes on most controls. Prefer them.
- Each test context starts from the saved seed session, so balances in tests can be asserted exactly.

## CI

`.github/workflows/e2e.yml` runs smoke on pull requests, sanity on pushes to `main`, and everything nightly.

## Intended purpose (from README.md)

The project is a QA workflow built around AI skills. The README describes this sequence:

1. Explore the target application and produce a site map as JSON.
2. Create test scenarios, then apply a test strategy to select the UI test cases worth automating.
3. Automate the selected scenarios with Playwright, split into regression and smoke suites.
4. Code-review the automation and run the tests.
5. For failures, use the healer skill to diagnose and fix them.

Steps 1 and 2 are in `doc/` (exploration, scenarios, strategy). Step 3 is `e2e/`.

## Git layout

`design-ai-workflow/` is its own git repository with a single commit on `main`. It sits inside a parent directory (`practice-AI-workflow`) that is also a git repo with no commits. Run git commands from inside `design-ai-workflow/` so they target the correct repository.
