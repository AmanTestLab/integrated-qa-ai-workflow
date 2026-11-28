import { test, expect } from '../../../fixtures';
import { MESSAGES } from '../../../testData';
import { USERS } from '../../../testData/users';

test.describe('Profile', () => {
  test.beforeEach(async ({ profilePage }) => {
    await profilePage.open();
  });

  test('PROF-001 [POS] Personal information shows the stored values', { tag: ['@sanity', '@profile'] }, async ({ page }) => {
    const body = page.locator('body');
    for (const value of ['Alex', 'Morgan', 'alex.morgan@example.com', '(415) 555-0101', '123 Market Street, San Francisco, CA 94105']) {
      await expect(body).toContainText(value);
    }
  });

  test('PROF-007 [NEG] A new password that does not match its confirmation is rejected with a message', { tag: ['@feature', '@profile'] }, async ({ page, profilePage }) => {
    await profilePage.currentPassword.fill(USERS.standard.password);
    await profilePage.newPassword.fill('NewPass123!');
    await profilePage.confirmPassword.fill('Other123!');
    await profilePage.changePassword.click();
    await expect(page.getByText(MESSAGES.passwordsDoNotMatch)).toBeVisible();
  });

  test('PROF-010 [POS] Two-factor authentication is labelled as a UI demonstration', { tag: ['@feature', '@profile'] }, async ({ page }) => {
    await expect(page.getByText('UI demonstration only')).toBeVisible();
  });
});
