import { test, expect } from '../../../fixtures';
import { EMPTY_STORAGE_STATE } from '../../../auth/roles';
import { MESSAGES, SEED } from '../../../testData';
import { USERS } from '../../../testData/users';
import { formatMoney, parseMoney } from '../../../utils/money';

test.describe('Accounts', () => {
  test('ACC-001 [POS] The accounts list shows both active accounts with correct values', { tag: ['@smoke', '@accounts'] }, async ({ accountsPage }) => {
    await accountsPage.open();
    await expect(accountsPage.table.rows).toHaveCount(SEED.accounts.length);
    for (const account of SEED.accounts) {
      const row = accountsPage.table.rowContaining(account.name);
      await expect(row).toContainText(account.mask);
      await expect(row).toContainText(account.type);
      await expect(row).toContainText(formatMoney(account.balance));
      await expect(row).toContainText(account.status);
    }
  });

  test('ACC-002 [POS] The accounts total matches the dashboard total', { tag: ['@sanity', '@accounts'] }, async ({ accountsPage, dashboardPage, page }) => {
    await accountsPage.open();
    let sum = 0;
    for (const account of SEED.accounts) {
      sum += await accountsPage.balanceOf(account.name);
    }
    await page.goto('dashboard');
    expect(parseMoney(await dashboardPage.cardValue('Total Net Worth'))).toBe(sum);
  });

  test('ACCT-001 [POS] My Accounts page shows heading, subtitle and table columns', { tag: ['@smoke', '@accounts'] }, async ({ accountsPage }) => {
    await accountsPage.open();
    await expect(accountsPage.heading).toHaveText('My Accounts');
    await expect(accountsPage.subtitle).toBeVisible();
    await expect(accountsPage.columnHeaders).toHaveText(['Account', 'Type', 'Balance', 'Status', 'Actions']);
  });

  test('ACCT-002 [POS] standard_user sees two seeded accounts with exact values', { tag: ['@smoke', '@accounts'] }, async ({ accountsPage }) => {
    await accountsPage.open();
    for (const account of SEED.accounts) {
      const row = accountsPage.rowFor(account.name);
      await expect(row).toContainText(account.mask);
      await expect(row).toContainText(account.type);
      await expect(row).toContainText(formatMoney(account.balance));
      await expect(row).toContainText(account.status);
    }
  });

  test.describe('signed out before sign-in', () => {
    test.use({ storageState: EMPTY_STORAGE_STATE });

    test('ACCT-003 [POS] overdraft_user sees Overdrawn checking and active savings', { tag: ['@sanity', '@accounts'] }, async ({ page, loginPage, accountsPage }) => {
      await loginPage.goto();
      await loginPage.signIn(USERS.overdraft.username, USERS.overdraft.password);
      await expect(page).toHaveURL(/\/dashboard$/);
      await accountsPage.open();
      for (const account of SEED.overdraftAccounts) {
        const row = accountsPage.rowFor(account.name);
        await expect(row).toContainText(account.mask);
        await expect(row).toContainText(account.type);
        await expect(row).toContainText(formatMoney(account.balance));
        await expect(row).toContainText(account.status);
      }
    });

    test('ACCT-005 [POS] frozen_user sees the frozen notice above the table', { tag: ['@sanity', '@accounts'] }, async ({ page, loginPage, accountsPage }) => {
      await loginPage.goto();
      await loginPage.signIn(USERS.frozen.username, USERS.frozen.password);
      await expect(page).toHaveURL(/\/dashboard$/);
      await accountsPage.open();
      await expect(accountsPage.frozenNotice).toBeVisible();
      await expect(page.getByText(MESSAGES.frozenNotice)).toBeVisible();
    });
  });

  test('ACCT-007 [POS] View link opens the account detail page', { tag: ['@sanity', '@accounts'] }, async ({ page, accountsPage, accountDetailPage }) => {
    await accountsPage.open();
    await accountsPage.viewButton('Everyday Checking').click();
    await expect(page).toHaveURL(/\/accounts\/acc-checking-1$/);
    await expect(accountDetailPage.summary).toBeVisible();
  });
});
