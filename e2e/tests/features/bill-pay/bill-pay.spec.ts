import { test, expect } from '../../../fixtures';
import { SEED } from '../../../testData';

test.describe('Bill Pay', () => {
  test('BILL-002 [NEG] Review Payment without a biller does not advance', { tag: ['@sanity', '@bill-pay'] }, async ({ page, billPayPage }) => {
    await billPayPage.open();
    await billPayPage.amount.fill(SEED.transferAmount.toFixed(2));
    await billPayPage.review.click();
    await expect(page).toHaveURL(/\/bill-pay$/);
    await expect(billPayPage.review).toBeVisible();
  });
});
