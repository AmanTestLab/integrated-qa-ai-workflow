---
name: qa-generate-test
description: Generate Playwright + TypeScript tests for one feature of the SecureBank e2e suite from the test strategy and scenarios, placing each spec in e2e/tests/features/<area>/ and each locator or action in its page class. Then run the tests, review failures, fix them, and repeat until green or a stop condition is reached. Use after qa-strategy, or when asked to generate, run and fix automated tests for a feature.
---

# qa-generate-test

Turn the approved scenarios into working Playwright tests, run them, and repair what breaks. One feature per invocation. The loop is: generate, run, review, fix, repeat.

## Inputs (read before writing any code)

Read these in full, in this order:

1. `doc/securebank-test-strategy.md`: the suite and decision for each scenario.
2. `doc/securebank-test-scenarios.md`: the scenario IDs, tags, priorities, status and expected results for the feature.
3. `doc/securebank-exploration.md`: only the parts that describe the feature's pages, data and observed messages.
4. Framework standards: `e2e/README.md` (layers, conventions, tags, selectors, adding a test), `CLAUDE.md` (architecture and facts that affect test code), and `e2e/playwright.config.ts` (projects and `testMatch`).
5. Existing framework code to reuse: `e2e/fixtures/index.ts`, `e2e/pages/` (base class, the page for this feature, components), `e2e/testData/`, `e2e/utils/`, `e2e/api/`.
6. One existing spec as a style reference, for example `e2e/tests/features/login/login.spec.ts`.
7. The `playwright-best-practices` skill, for coding standards and patterns. If it does not exist, use the standards above and the existing code as the reference, and apply standard Playwright practice (web-first assertions, `getByTestId` and role locators, no fixed waits) where they do not conflict with them.


If the strategy or scenarios document is missing, stop and ask for `qa-strategy` or `qa-scenarios` to be run first.

## Step 1: select scenarios

From the strategy's decision table, take the scenarios for the feature with these decisions:

| Decision | Generate? |
|---|---|
| `Automate now` | Yes |
| `Automate with data reset` | Yes, with a reset or fresh-session setup in the test |
| `Explore first` | No. Report the ID and skip it. |
| `Isolated env only` | No. Report the ID and skip it. |
| `Drop` | No |

Also check the scenario status. A `Verify` scenario that the strategy marks `Automate now` must have its expected result confirmed in the exploration report first. If it is not confirmed, skip it and report it.

Check for existing coverage before writing: `grep -rn "<ID>" e2e/tests`. Do not generate a test for an ID that already exists.

## Step 2: generate the code

Put each piece in the layer that owns it:

| What | Where |
|---|---|
| Locators and actions for the feature's page | `e2e/pages/<Page>.ts`. Add missing locators here, not in the spec. |
| Shared UI pieces | `e2e/pages/components/` |
| Seed values, messages, routes, users | `e2e/testData/`. Add new values here, never inline in a spec. |
| Helpers for parsing or comparing | `e2e/utils/` |
| Test code | `e2e/tests/features/<area>/<area>.spec.ts` |

Rules for the spec:

- Import `test` and `expect` from `../../../fixtures`, never from `@playwright/test`.
- Title format: `<ID> [<TAG>] <scenario title>`, for example `LOGIN-001 [POS] Sign in with standard_user lands on the dashboard`. Use the scenario's ID, tag and title.
- Add `{ tag: [...] }` with exactly one suite tag (`@smoke`, `@sanity` or `@feature`), the module tag (`@login`, `@transfer`, ...), and `@security`, `@mutating` or `@defect-check` where they apply.
- Use `test.use({ storageState: ... })` or `beforeEach` for setup. Each browser test starts from the saved seed session.
- Assert in the test body with web-first assertions (`toBeVisible`, `toHaveURL`, `toHaveText`). Read state through the page object.
- Do not put selectors in specs. No `page.locator('css')`, no `waitForTimeout`, no `process.env`.
- Do not use dialogs (`alert`, `confirm`, `prompt`). For security checks, assert the rendered text or the response.
- Do not use real credentials. Use only the test users in `testData/users.ts`.

Known defects: when the scenario is a defect candidate or the app is known to be wrong, write the test with the expected (correct) behavior, tag it `@defect-check`, and wrap the assertion in `test.fail(...)`. The test then passes while the defect exists. Never weaken an assertion to match what the app currently does.

API scenarios go in `e2e/tests/features/api/` and use the `api` project (no browser session), with the `sessionApi` or `bankState` fixtures.

## Step 3: static checks

From `e2e/`:

```bash
npm run typecheck
npx eslint <changed files>
```

Fix type and lint errors before running the browser tests.

## Step 4: run

Run the feature's tests, not the whole suite:

```bash
cd e2e
npx playwright test tests/features/<area>/
```

For a single scenario: `npx playwright test --grep "<ID>"`.

Keep the run output. Failures are reported in the list reporter; traces, screenshots and `error-context.md` files are under `e2e/test-results/`.

## Step 5: review failures

For each failing test, decide which of these it is. Read the error, the failing line, and the `error-context.md` or trace (`npx playwright show-trace <trace.zip>`) before deciding.

| Category | Evidence | Fix |
|---|---|---|
| Test or locator problem | Element not found, wrong selector, wrong wait, timing | Fix the locator or action in the page class, or the assertion's timing. Keep the expected result. |
| Test data problem | Wrong seeded value, wrong message text | Correct the value in `testData/`, checking it against the exploration report. |
| Environment or setup problem | Setup project failed, network error, session not saved | Fix setup and re-run. Do not change the test. |
| App behaves differently from the scenario | Observed behavior is clear and contradicts the expected result | Do not change the expected result to match. Mark `@defect-check` with `test.fail(...)` and note the defect in the scenario's status as `Defect candidate`. |
| Unclear | The report does not settle whether the app or the test is wrong | Stop the loop for this test and report it. |

## Step 6: loop

After each fix, return to Step 3 and re-run only the failing tests with `--grep`. Then re-run the feature folder once everything is green.

Stop when one of these holds:

- All generated tests pass, or are marked `@defect-check` and pass through `test.fail`.
- The same test fails with the same error after 3 fix attempts. Report it with the error and what was tried.
- A failure falls in the "Unclear" category.
- The app is unreachable, or the setup project cannot sign in. These are environment problems, not test problems.

Do not loop without progress. Each iteration must change something specific and must be justified by the failure's evidence.

## Step 7: report

Finish with:

- Scenarios generated, by ID, with the file path.
- Scenarios skipped and why (decision or status).
- Final run result: passed, failed, and `test.fail` (defect-check) counts, from the actual run output.
- Each fix made in the loop, and why.
- Anything still failing, with the error text and the next step.
- Anything that needs a human decision (defect confirmation, data change, unclear expected result).

Report what the run showed. If tests were not run, say so.

## Rules

- Scenario expected results come from the scenarios document. Do not invent expectations.
- Keep one behavior per test. Keep the scenario ID in the title.
- Locators belong in page classes, data in `testData/`, assertions in tests.
- Prefer the API layer when the strategy says the same check can run there.
- Do not edit `doc/` files as part of a generate-and-fix loop, except to update a scenario's status to `Defect candidate` when a defect is confirmed.
- Do not commit. The user reviews the changes first.
