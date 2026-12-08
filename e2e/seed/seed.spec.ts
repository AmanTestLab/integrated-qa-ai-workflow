import { test } from '../fixtures';
import { env } from '../env/config';

// Framework file (see ../../framework-manifest.txt).
// Seed check: it opens the home page (HOME_PATH in qa-project.env) from the saved standard-user
// session, proving that the session the agents' browser loads (`npx playwright cli state-load
// .auth/standard.json`) starts where every UI test starts. It is not a scenario: it has no ID and
// asserts nothing.
test('seed', { tag: '@seed' }, async ({ page }) => {
  await page.goto(env.homePath);
});
