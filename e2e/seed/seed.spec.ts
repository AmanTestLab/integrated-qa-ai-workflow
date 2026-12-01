import { test } from '../fixtures';
import { env } from '../env/config';

// Framework file (see ../../framework-manifest.txt).
// Seed for the Playwright test agents (planner_setup_page in the playwright-test MCP server).
// It opens the home page (HOME_PATH in qa-project.env) from the saved standard-user session, so
// the agent's browser starts exactly where every UI test starts. It is not a scenario: it has no
// ID and asserts nothing.
test('seed', { tag: '@seed' }, async ({ page }) => {
  await page.goto(env.homePath);
});
