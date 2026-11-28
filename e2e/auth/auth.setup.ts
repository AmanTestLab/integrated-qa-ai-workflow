// Setup project: signs in once as the standard user and saves the session for the UI projects.
import { test as setup, expect } from '@playwright/test';
import { USERS } from '../testData/users';
import { ROUTES } from '../testData/index';
import { LoginPage } from '../pages/LoginPage';
import { STORAGE_STATE } from './roles';

setup('authenticate standard user', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.signIn(USERS.standard.username, USERS.standard.password);
  await expect(page).toHaveURL(new RegExp(`/${ROUTES.dashboard}$`));
  await page.context().storageState({ path: STORAGE_STATE.standard });
});
