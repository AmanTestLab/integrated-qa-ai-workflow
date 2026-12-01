import { test as setup, expect } from '../fixtures';
import { env } from '../env/config';
import { SESSION_USERS } from '../testData';
import { STORAGE_STATE, sessionFile } from './roles';

// Framework file (see ../../framework-manifest.txt). Do not adapt it per project.
//
// Signs in once per role in SESSION_USERS (testData/users.ts) through the project's LoginPage
// (`goto()` and `signIn(username, password)`), checks that the browser reached HOME_PATH, and saves
// the session. An app without sign-in leaves SESSION_USERS empty, and the standard session is then
// an anonymous visit to HOME_PATH.
const homePathname = new URL(env.homePath, env.baseUrl).pathname;
const sessionUsers = Object.entries(SESSION_USERS);

if (sessionUsers.length === 0) {
  setup('save an anonymous session', async ({ page }) => {
    await page.goto(env.homePath);
    await page.context().storageState({ path: STORAGE_STATE.standard });
  });
}

for (const [role, user] of sessionUsers) {
  setup(`sign in as the ${role} user and save the session`, async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.signIn(user.username, user.password);
    await expect(page).toHaveURL((url) => url.pathname === homePathname);
    await page.context().storageState({ path: sessionFile(role) });
  });
}
