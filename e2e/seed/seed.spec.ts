import { test } from '../fixtures';
import { env } from '../env/config';

// Framework file (see ../../framework-manifest.txt).
// Session check. It opens the home page (HOME_PATH in qa-project.env) from the saved
// standard-user session, so a pass shows that the saved sign-in works and lands where every UI
// test starts. The Playwright CLI sessions that the skills use start from the same saved
// session (scripts/qa_browser.py). It is not a scenario: it has no ID and asserts nothing.
test('seed', { tag: '@seed' }, async ({ page }) => {
  await page.goto(env.homePath);
});
