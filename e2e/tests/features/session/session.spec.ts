import { test, expect } from '../../../fixtures';
import { EMPTY_STORAGE_STATE } from '../../../auth/roles';
import { ROUTES } from '../../../testData';

const PROTECTED = [
  ROUTES.dashboard, ROUTES.accounts, ROUTES.transfer, ROUTES.sendMoney, ROUTES.billPay,
  ROUTES.transactions, ROUTES.applyLoan, ROUTES.notifications, ROUTES.profile, ROUTES.testCases,
];

test.describe('Session and navigation', () => {
  test('SESS-001 [POS] Logout returns to the sign-in page', { tag: ['@smoke', '@session'] }, async ({ page, appShell, loginPage }) => {
    await page.goto(ROUTES.dashboard);
    await appShell.signOut();
    await expect(loginPage.submit).toBeVisible();
  });

  test('SESS-002 [SEC] After logout, going back does not show dashboard data', { tag: ['@sanity', '@session', '@security'] }, async ({ page, appShell, dashboardPage }) => {
    await page.goto(ROUTES.dashboard);
    await appShell.signOut();
    await page.goBack();
    if (/\/dashboard$/.test(page.url())) {
      await expect(dashboardPage.greeting).toHaveCount(0);
    } else {
      await expect(page).toHaveURL(/\/login$/);
    }
  });

  test.describe('signed out', () => {
    test.use({ storageState: EMPTY_STORAGE_STATE });

    test('SESS-003 [SEC] Every protected route redirects to sign-in when signed out', { tag: ['@sanity', '@session', '@security'] }, async ({ page }) => {
      for (const route of PROTECTED) {
        await page.goto(route);
        await expect(page, `route ${route}`).toHaveURL(/\/login$/);
      }
    });
  });

  test('SESS-004 [POS] The sidebar highlights the current page', { tag: ['@feature', '@session'] }, async ({ page, appShell }) => {
    await page.goto(ROUTES.accounts);
    await expect(appShell.sidebarLink('accounts')).toHaveClass(/bg-violet-600/);
    await expect(appShell.sidebarLink('dashboard')).not.toHaveClass(/bg-violet-600/);
  });

  test('SESS-007 [NEG] An unknown route shows the not-found page', { tag: ['@feature', '@session'] }, async ({ page }) => {
    await page.goto('does-not-exist');
    await expect(page.getByText('Page Not Found')).toBeVisible();
  });
});
