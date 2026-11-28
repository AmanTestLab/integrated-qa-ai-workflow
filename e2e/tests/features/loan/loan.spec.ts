import { test, expect } from '../../../fixtures';
import { SEED } from '../../../testData';

test.describe('Apply for a Loan', () => {
  test('LOAN-001 [POS] The loan list shows the first five of six loans', { tag: ['@sanity', '@loan'] }, async ({ page, loanPage }) => {
    await loanPage.open();
    await expect(page.getByText(new RegExp(`Showing 1\\D+${SEED.loansPageSize} of ${SEED.loansTotal}`))).toBeVisible();
    await expect(loanPage.table.rows).toHaveCount(SEED.loansPageSize);
    await expect(loanPage.table.rows.first()).toContainText('LOAN-20260615-1000');
  });
});
