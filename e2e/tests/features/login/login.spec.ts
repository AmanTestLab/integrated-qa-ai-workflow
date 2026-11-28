import { test, expect } from '../../../fixtures';
import { EMPTY_STORAGE_STATE } from '../../../auth/roles';
import { MESSAGES } from '../../../testData';
import { USERS } from '../../../testData/users';

test.describe('Login', () => {
  test.use({ storageState: EMPTY_STORAGE_STATE });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('LOGIN-001 [POS] Sign in with standard_user lands on the dashboard', { tag: ['@smoke', '@login'] }, async ({ page, loginPage, dashboardPage }) => {
    await loginPage.signIn(USERS.standard.username, USERS.standard.password);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.greeting).toContainText('Welcome back, Tom');
  });

  test('LOGIN-002 [NEG] Submitting with both fields empty shows the username message', { tag: ['@smoke', '@login'] }, async ({ page, loginPage }) => {
    await loginPage.submit.click();
    await expect(page.getByText(MESSAGES.emptyUsername)).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('LOGIN-003 [NEG] A wrong password shows the incorrect-credentials message', { tag: ['@smoke', '@login'] }, async ({ page, loginPage }) => {
    await loginPage.signIn(USERS.wrongPassword.username, USERS.wrongPassword.password);
    await expect(page.getByText(MESSAGES.incorrectCredentials)).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('LOGIN-009 [EDGE] The username message clears after a later failed sign-in', { tag: ['@sanity', '@login', '@defect-check'] }, async ({ page, loginPage }) => {
    await loginPage.submit.click();
    await expect(page.getByText(MESSAGES.emptyUsername)).toBeVisible();
    await loginPage.signIn(USERS.wrongPassword.username, USERS.wrongPassword.password);
    await expect(page.getByText(MESSAGES.incorrectCredentials)).toBeVisible();
    await expect(page.getByText(MESSAGES.emptyUsername)).toHaveCount(0);
  });

  test('LOGIN-011 [POS] Pressing Enter in the password field submits the form', { tag: ['@feature', '@login'] }, async ({ page, loginPage }) => {
    await loginPage.username.fill(USERS.standard.username);
    await loginPage.password.fill(USERS.standard.password);
    await loginPage.password.press('Enter');
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('LOGIN-013 [POS] The show-password toggle switches the field between masked and visible', { tag: ['@feature', '@login'] }, async ({ loginPage }) => {
    await loginPage.password.fill(USERS.standard.password);
    await expect(loginPage.password).toHaveAttribute('type', 'password');
    await loginPage.showPasswordToggle.click();
    await expect(loginPage.password).toHaveAttribute('type', 'text');
    await loginPage.showPasswordToggle.click();
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });

  test('LOGIN-015 [POS] The forgot-password link opens the reset page', { tag: ['@feature', '@login'] }, async ({ page, loginPage, forgotPasswordPage }) => {
    await expect(loginPage.forgotPasswordLink).toHaveAttribute('href', '/bank/forgot-password');
    await loginPage.forgotPasswordLink.click();
    await expect(page).toHaveURL(/\/forgot-password$/);
    await expect(forgotPasswordPage.title).toBeVisible();
  });

  test('LOGIN-004 [NEG] Sign in as locked_user shows suspension banner', { tag: ['@smoke', '@login'] }, async ({ page, loginPage }) => {
    await loginPage.signIn(USERS.locked.username, USERS.locked.password);
    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(MESSAGES.accountSuspended);
    await expect(page).toHaveURL(/\/login$/);
  });

  test('LOGIN-005 [POS] Sign in as frozen_user reaches dashboard', { tag: ['@sanity', '@login'] }, async ({ page, loginPage, dashboardPage }) => {
    await loginPage.signIn(USERS.frozen.username, USERS.frozen.password);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.greeting).toBeVisible();
  });

  test('LOGIN-010 [SEC] Password field masks typed input', { tag: ['@sanity', '@security', '@login'] }, async ({ loginPage }) => {
    await loginPage.password.fill(USERS.standard.password);
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });
});
