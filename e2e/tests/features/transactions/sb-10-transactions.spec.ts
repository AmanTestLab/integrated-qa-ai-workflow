import { test, expect } from '../../../fixtures';
import {
  SEED_TRANSACTION_COUNT,
  TXN_ACCOUNT_OPTIONS,
  TXN_COMBINED,
  TXN_FULL_LIST,
  TXN_HIGH_YIELD_ROWS,
  TXN_NO_MATCH_MESSAGE,
  TXN_NO_MATCH_TERM,
  TXN_NO_TRANSACTIONS_COUNT,
  TXN_PAGE_SIZE,
  TXN_SEARCH_UBER,
  TXN_TYPE_OPTIONS,
  TXN_TYPE_TOTALS,
} from '../../../testData';

// Jira SB-10: Search and Filter Transactions.
// Scenarios: doc/jira-sb-10-test-scenarios.md. Strategy: doc/jira-sb-10-test-strategy.md.
// The filters only change the view: no request is made and no data changes, so every test is read-only.

test.describe('SB-10 Search and filter transactions, standard user', () => {
  test.beforeEach(async ({ transactionsPage }) => {
    await transactionsPage.goto();
  });

  test(
    'SB-10-TXN-001 [POS] Typing a description in the search field narrows the list to matching transactions without submitting',
    { tag: ['@smoke', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      await expect(transactionsPage.countLine).toHaveText(TXN_FULL_LIST.firstPageCount);

      await transactionsPage.search(TXN_SEARCH_UBER.term);
      await expect(transactionsPage.descriptions).toHaveText(TXN_SEARCH_UBER.descriptions);
      await expect(transactionsPage.countLine).toHaveText(TXN_SEARCH_UBER.count);

      // Matching is case-insensitive.
      await transactionsPage.search(TXN_SEARCH_UBER.term.toLowerCase());
      await expect(transactionsPage.descriptions).toHaveText(TXN_SEARCH_UBER.descriptions);

      // Matching is substring: "Ub" also matches "Netflix Subscription".
      await transactionsPage.search('Ub');
      await expect(transactionsPage.descriptions).toHaveText(['Uber', 'Netflix Subscription']);

      await transactionsPage.search('');
      await expect(transactionsPage.countLine).toHaveText(TXN_FULL_LIST.firstPageCount);
    },
  );

  test(
    'SB-10-TXN-002 [POS] Selecting an account in the Account dropdown shows only that account\'s transactions',
    { tag: ['@sanity', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      await transactionsPage.selectAccount(TXN_ACCOUNT_OPTIONS.savings);

      await expect(transactionsPage.descriptions).toHaveText(TXN_HIGH_YIELD_ROWS.descriptions);
      await expect(transactionsPage.countLine).toHaveText(TXN_HIGH_YIELD_ROWS.count);

      await transactionsPage.selectAccount(TXN_ACCOUNT_OPTIONS.all);
      await expect(transactionsPage.countLine).toHaveText(TXN_FULL_LIST.firstPageCount);
    },
  );

  test(
    'SB-10-TXN-003 [POS] Selecting Debits in the type filter shows only negative transactions, and Credits only positive ones',
    { tag: ['@feature', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      for (const label of TXN_TYPE_OPTIONS) {
        await expect(transactionsPage.typeButton(label)).toBeVisible();
      }
      await expect(transactionsPage.typeButton('All')).toHaveAttribute('aria-pressed', 'true');

      await transactionsPage.selectType('Debits');
      await expect(transactionsPage.countLine).toHaveText(TXN_TYPE_TOTALS.debits.count);
      await expect(transactionsPage.amounts).toHaveText(Array(TXN_TYPE_TOTALS.debits.total).fill(/^-\$/));

      await transactionsPage.selectType('Credits');
      await expect(transactionsPage.countLine).toHaveText(TXN_TYPE_TOTALS.credits.count);
      await expect(transactionsPage.amounts).toHaveText(Array(TXN_TYPE_TOTALS.credits.total).fill(/^\+\$/));

      await transactionsPage.selectType('All');
      await expect(transactionsPage.countLine).toHaveText(TXN_FULL_LIST.firstPageCount);
    },
  );

  test(
    'SB-10-TXN-004 [POS] Combining Account, Type and search filters shows only transactions that match all of them',
    { tag: ['@sanity', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      await transactionsPage.selectAccount(TXN_COMBINED.account);
      await transactionsPage.selectType(TXN_COMBINED.type);
      await transactionsPage.search(TXN_COMBINED.term);

      await expect(transactionsPage.descriptions).toHaveText(TXN_COMBINED.descriptions);
      await expect(transactionsPage.countLine).toHaveText(TXN_COMBINED.count);
    },
  );

  test(
    'SB-10-TXN-005 [NEG] A search with no match shows "No transactions match your filters.", and clearing the search restores all 18 transactions',
    { tag: ['@feature', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      await transactionsPage.search(TXN_NO_MATCH_TERM);

      await expect(transactionsPage.noMatchMessage).toBeVisible();
      await expect(transactionsPage.noMatchMessage).toHaveText(TXN_NO_MATCH_MESSAGE);
      await expect(transactionsPage.countLine).toHaveText(TXN_NO_TRANSACTIONS_COUNT);
      await expect(transactionsPage.rows).toHaveCount(0);

      await transactionsPage.search('');
      await expect(transactionsPage.countLine).toHaveText(TXN_FULL_LIST.firstPageCount);
      await expect(transactionsPage.rows).toHaveCount(TXN_PAGE_SIZE);

      await transactionsPage.nextPageButton.click();
      await expect(transactionsPage.countLine).toHaveText(TXN_FULL_LIST.secondPageCount);
      await expect(transactionsPage.rows).toHaveCount(SEED_TRANSACTION_COUNT - TXN_PAGE_SIZE);
    },
  );
});
