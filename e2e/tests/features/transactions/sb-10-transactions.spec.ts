import { test, expect } from '../../../fixtures';
import {
  TXN_ACCOUNT_CHECKING,
  TXN_CREDITS_CHECKING,
  TXN_FILTER_TEXT,
  TXN_FIRST_UNFILTERED_ROW,
  TXN_NO_MATCH_SEARCH,
  TXN_PAGE_SIZE,
  TXN_RESET_PAGE_INFO,
  TXN_RESET_START,
  TXN_SEARCH_UBER,
} from '../../../testData';

// Jira SB-10: Search and Filter Transactions.
// Scenarios: doc/jira-sb-10-test-scenarios.md. Strategy: doc/jira-sb-10-test-strategy.md.
// Filtering runs in the browser and changes only the view, so these tests are read-only and
// each one starts from the saved seed session.

test.describe('SB-10 Search and filter transactions, standard user', () => {
  test.beforeEach(async ({ transactionsPage }) => {
    await transactionsPage.goto();
  });

  test(
    'SB-10-TXN-001 [POS] Description search "Uber" narrows the list to the one matching transaction',
    { tag: ['@smoke', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      await transactionsPage.search(TXN_SEARCH_UBER.term);

      await expect(transactionsPage.rows).toHaveCount(TXN_SEARCH_UBER.rowCount);
      await expect(transactionsPage.rowCell(0, 'date')).toHaveText(TXN_SEARCH_UBER.date);
      await expect(transactionsPage.rowCell(0, 'account')).toHaveText(TXN_SEARCH_UBER.account);
      await expect(transactionsPage.rowCell(0, 'description')).toHaveText(TXN_SEARCH_UBER.description);
      await expect(transactionsPage.rowCell(0, 'category')).toHaveText(TXN_SEARCH_UBER.category);
      await expect(transactionsPage.rowCell(0, 'amount')).toHaveText(TXN_SEARCH_UBER.amount);
      await expect(transactionsPage.paginationInfo).toHaveText(TXN_SEARCH_UBER.pageInfo);
    },
  );

  test(
    'SB-10-TXN-002 [POS] Account dropdown "Everyday Checking" shows only that account\'s transactions',
    { tag: ['@sanity', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      await transactionsPage.chooseAccount(TXN_ACCOUNT_CHECKING.account);

      await expect(transactionsPage.rowsNotFor(TXN_ACCOUNT_CHECKING.account)).toHaveCount(0);
      await expect(transactionsPage.rows).toHaveCount(TXN_PAGE_SIZE);
      await expect(transactionsPage.paginationInfo).toHaveText(TXN_ACCOUNT_CHECKING.pageInfo);
    },
  );

  test(
    'SB-10-TXN-003 [POS] Account, type and search filters together show only the rows matching all three',
    { tag: ['@sanity', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      const credits = TXN_CREDITS_CHECKING;
      await transactionsPage.chooseAccount(credits.account);
      await transactionsPage.chooseType(credits.type);

      // Account and type alone: the Everyday Checking credits.
      await expect(transactionsPage.rows).toHaveCount(credits.rowCount);
      await expect(transactionsPage.paginationInfo).toHaveText(credits.pageInfo);

      // Adding the description search narrows it to one row.
      await transactionsPage.search(credits.search);
      await expect(transactionsPage.rows).toHaveCount(credits.searchRowCount);
      await expect(transactionsPage.rowCell(0, 'date')).toHaveText(credits.searchDate);
      await expect(transactionsPage.rowCell(0, 'account')).toHaveText(credits.account);
      await expect(transactionsPage.rowCell(0, 'description')).toHaveText(credits.searchDescription);
      await expect(transactionsPage.rowCell(0, 'category')).toHaveText(credits.searchCategory);
      await expect(transactionsPage.rowCell(0, 'amount')).toHaveText(credits.searchAmount);
      await expect(transactionsPage.paginationInfo).toHaveText(credits.searchPageInfo);
    },
  );

  test(
    'SB-10-TXN-004 [NEG] A search with no matches shows "No transactions match your filters."',
    { tag: ['@sanity', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      await transactionsPage.search(TXN_NO_MATCH_SEARCH);

      await expect(transactionsPage.rows).toHaveCount(0);
      await expect(transactionsPage.noResultsRow).toBeVisible();
      await expect(transactionsPage.paginationInfo).toHaveText(TXN_FILTER_TEXT.noResultsPagination);
      await expect(transactionsPage.searchInput).toBeVisible();
      await expect(transactionsPage.typeFilter).toBeVisible();
    },
  );

  test(
    'SB-10-TXN-005 [POS] Clearing the search and setting type "All" and account "All accounts" restores the full list',
    { tag: ['@sanity', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      const start = TXN_RESET_START;
      await transactionsPage.search(start.search);
      await transactionsPage.chooseType(start.type);
      await transactionsPage.chooseAccount(start.account);
      await expect(transactionsPage.rows).toHaveCount(1);

      await transactionsPage.search('');
      await transactionsPage.chooseType(TXN_FILTER_TEXT.typeAll);
      await transactionsPage.chooseAccount(TXN_FILTER_TEXT.allAccounts);

      await expect(transactionsPage.searchInput).toHaveValue('');
      await expect(transactionsPage.typeButton(TXN_FILTER_TEXT.typeAll)).toHaveAttribute('aria-pressed', 'true');
      await expect(transactionsPage.accountValue).toHaveText(TXN_FILTER_TEXT.allAccountsValue);
      await expect(transactionsPage.rows).toHaveCount(TXN_PAGE_SIZE);
      await expect(transactionsPage.paginationInfo).toHaveText(TXN_RESET_PAGE_INFO);
      await expect(transactionsPage.rowCell(0, 'date')).toHaveText(TXN_FIRST_UNFILTERED_ROW.date);
      await expect(transactionsPage.rowCell(0, 'description')).toHaveText(TXN_FIRST_UNFILTERED_ROW.description);
    },
  );
});
