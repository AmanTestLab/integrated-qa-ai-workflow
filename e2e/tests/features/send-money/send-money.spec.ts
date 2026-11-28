import { test, expect } from '../../../fixtures';
import { SEED } from '../../../testData';

test.describe('Send Money', () => {
  test('SND-002 [NEG] Review & Send without a payee does not advance', { tag: ['@sanity', '@send-money'] }, async ({ page, sendMoneyPage }) => {
    await sendMoneyPage.open();
    await sendMoneyPage.amount.fill(SEED.transferAmount.toFixed(2));
    await sendMoneyPage.review.click();
    await expect(page).toHaveURL(/\/send-money$/);
    await expect(sendMoneyPage.review).toBeVisible();
  });
});
