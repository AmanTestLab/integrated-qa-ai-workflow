import { test, expect } from '../../../fixtures';
import { ACCOUNT_IDS, MESSAGES, SEED } from '../../../testData';
import { formatMoney } from '../../../utils/money';

test.describe('Account detail', () => {
  test('ACCD-001 [POS] First page shows 10 transactions and total 12', { tag: ['@smoke', '@transactions'] }, async ({ accountDetailPage }) => {
    await accountDetailPage.openAccount(ACCOUNT_IDS.checking);
    await expect(accountDetailPage.summary).toHaveText(SEED.checkingDetail.summaryPage1);
    await expect(accountDetailPage.table.rows).toHaveCount(SEED.transactionsPageSize);
    const first = accountDetailPage.table.rows.first();
    await expect(first).toContainText('Jun 22, 2026');
    await expect(first).toContainText(SEED.checkingDetail.firstRowText);
    await expect(first).toContainText('+$3,200.00');
    // The newest transaction's running balance equals the account's current balance.
    await expect(first).toContainText(formatMoney(SEED.checkingDetail.currentBalance));
  });

  test('ACCD-002 [NEG] Unknown account ID shows "Account not found"', { tag: ['@smoke', '@transactions'] }, async ({ page, accountDetailPage }) => {
    await accountDetailPage.openAccount(ACCOUNT_IDS.unknown);
    await expect(accountDetailPage.notFoundHeading).toBeVisible();
    await expect(page.getByText(MESSAGES.unknownAccount)).toBeVisible();
    await expect(page.getByText('Back to Accounts')).toBeVisible();
  });

  test('TXN-017 [SEC] Search input with markup is rendered as text', { tag: ['@sanity', '@transactions', '@security'] }, async ({ page, accountDetailPage }) => {
    await accountDetailPage.openAccount(ACCOUNT_IDS.checking);
    await accountDetailPage.search.fill('<b>x</b>');
    await expect(accountDetailPage.search).toHaveValue('<b>x</b>');
    // No match renders one empty-state row with the message; no data row (rows showing an amount) remains.
    await expect(page.getByText(MESSAGES.noTransactionsMatch)).toBeVisible();
    await expect(accountDetailPage.table.rows.filter({ hasText: '$' })).toHaveCount(0);
    await expect(page.locator('b', { hasText: 'x' })).toHaveCount(0);
  });
});
