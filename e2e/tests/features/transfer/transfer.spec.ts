import { test, expect } from '../../../fixtures';
import { SEED } from '../../../testData';
import { USERS } from '../../../testData/users';

const FROM = SEED.accounts[0].name;
const TO = SEED.accounts[1].name;

test.describe('Transfer', () => {
  test.beforeEach(async ({ transferPage }) => {
    await transferPage.open();
  });

  test('TRF-001 [POS] A valid transfer is confirmed and both balances change by the amount', { tag: ['@sanity', '@transfer', '@mutating'] }, async ({ transferPage, bankState, page }) => {
    await transferPage.chooseFrom(FROM);
    await transferPage.chooseTo(TO);
    await transferPage.amount.fill(SEED.transferAmount.toFixed(2));
    await transferPage.review.click();
    await expect(transferPage.confirm).toBeVisible();
    await transferPage.confirm.click();
    await expect(page).toHaveURL(/\/transfer\/confirmation$/);
    await expect(page.getByText('Back to Dashboard')).toBeVisible();

    const balances = await bankState.balances(USERS.standard.username);
    expect(balances[FROM]).toBe(SEED.accounts[0].balance - SEED.transferAmount);
    expect(balances[TO]).toBe(SEED.accounts[1].balance + SEED.transferAmount);
  });

  test('TRF-002 [NEG] Review with no accounts and no amount does not advance', { tag: ['@feature', '@transfer'] }, async ({ page, transferPage }) => {
    await transferPage.review.click();
    await expect(transferPage.confirm).toHaveCount(0);
    await expect(page).toHaveURL(/\/transfer$/);
    await expect(transferPage.review).toBeVisible();
  });

  test('TRF-010 [EDGE] The amount field rejects letters', { tag: ['@feature', '@transfer'] }, async ({ transferPage }) => {
    await transferPage.amount.pressSequentially('abc');
    await expect(transferPage.amount).toHaveValue('');
  });

  test('TRF-011 [POS] An empty memo is allowed and the review step shows the transfer', { tag: ['@feature', '@transfer'] }, async ({ transferPage }) => {
    await transferPage.chooseFrom(FROM);
    await transferPage.chooseTo(TO);
    await transferPage.amount.fill(SEED.transferAmount.toFixed(2));
    await transferPage.review.click();
    await expect(transferPage.confirm).toBeVisible();
    await transferPage.cancel.click();
    await expect(transferPage.review).toBeVisible();
  });

  test('TRF-016 [POS] A completed transfer appears at the top of Transactions', { tag: ['@feature', '@transfer', '@mutating'] }, async ({ transferPage, transactionsPage }) => {
    const memo = 'TRF-016 memo';
    await transferPage.chooseFrom(FROM);
    await transferPage.chooseTo(TO);
    await transferPage.amount.fill(SEED.transferAmount.toFixed(2));
    await transferPage.memo.fill(memo);
    await transferPage.review.click();
    await transferPage.confirm.click();
    await transactionsPage.open();
    const newest = transactionsPage.table.rows.first();
    await expect(newest).toContainText(`Transfer to ${TO}`);
    await expect(newest).toContainText(memo);
    await expect(newest).toContainText('-$1.00');
  });
});
