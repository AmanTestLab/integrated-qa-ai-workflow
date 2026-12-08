import { test, expect } from '../../../fixtures';
import {
  ALL_TRANSACTIONS_SEED,
  EVERYDAY_CHECKING_SEED,
  NO_MATCH_SEARCH,
  TRANSACTIONS_TEXT,
  TRANSACTION_FILTERS,
  UBER_TRANSACTION,
  showingText,
} from '../../../testData';

// Jira SB-10: Search and Filter Transactions.
// Scenarios: doc/jira-sb-10-test-scenarios.md. Strategy: doc/jira-sb-10-test-strategy.md.
// Filters only change the view, so each test reads the seeded list without changing data.
// Rows are checked on page 1 (the table shows 10 a page); totals come from the pagination text.

const EVERYDAY = TRANSACTION_FILTERS.everydayChecking;

test.describe('SB-10 Search and Filter Transactions, standard user', () => {
  test.beforeEach(async ({ transactionsPage }) => {
    await transactionsPage.goto();
  });

  test(
    'SB-10-TXN-001 [POS] Search by description narrows the list to matching transactions',
    { tag: ['@sanity', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      await transactionsPage.chooseAccount(EVERYDAY);
      await transactionsPage.chooseType(TRANSACTION_FILTERS.types.debits);
      await transactionsPage.search('uber');

      await expect(transactionsPage.rows).toHaveCount(1);
      await expect(transactionsPage.paginationInfo).toHaveText(showingText(1, 1));
      await expect(transactionsPage.dates).toHaveText([UBER_TRANSACTION.date]);
      await expect(transactionsPage.descriptions).toHaveText([UBER_TRANSACTION.description]);
      await expect(transactionsPage.amounts).toHaveText([UBER_TRANSACTION.amount]);
    },
  );

  test(
    'SB-10-TXN-002 [POS] Account dropdown shows only the chosen account\'s transactions',
    { tag: ['@smoke', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      await transactionsPage.chooseAccount(EVERYDAY);

      await expect(transactionsPage.paginationInfo).toHaveText(
        showingText(10, EVERYDAY_CHECKING_SEED.total),
      );
      await expect(transactionsPage.rows).toHaveCount(10);
      await expect(transactionsPage.rowsOutsideAccount(EVERYDAY)).toHaveCount(0);

      await transactionsPage.chooseAccount(TRANSACTION_FILTERS.allAccounts);
      await expect(transactionsPage.paginationInfo).toHaveText(
        showingText(10, ALL_TRANSACTIONS_SEED.total),
      );
    },
  );

  test(
    'SB-10-TXN-003 [POS] Type filter shows only credits, or only debits',
    { tag: ['@smoke', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      const { credits, debits } = EVERYDAY_CHECKING_SEED;
      await transactionsPage.chooseAccount(EVERYDAY);

      await transactionsPage.chooseType(TRANSACTION_FILTERS.types.credits);
      await expect(transactionsPage.paginationInfo).toHaveText(showingText(credits.count, credits.count));
      await expect(transactionsPage.descriptions).toHaveText([...credits.descriptions]);
      await expect(transactionsPage.amounts).toHaveText([...credits.amounts]);

      await transactionsPage.chooseType(TRANSACTION_FILTERS.types.debits);
      await expect(transactionsPage.paginationInfo).toHaveText(showingText(debits.count, debits.count));
      await expect(transactionsPage.descriptions).toHaveText([...debits.descriptions]);
      await expect(transactionsPage.amounts).toHaveText([...debits.amounts]);

      await transactionsPage.chooseType(TRANSACTION_FILTERS.types.all);
      await expect(transactionsPage.paginationInfo).toHaveText(
        showingText(10, EVERYDAY_CHECKING_SEED.total),
      );
    },
  );

  test(
    'SB-10-TXN-004 [POS] Account, type and search filters combine as an intersection',
    { tag: ['@feature', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      const { credits } = EVERYDAY_CHECKING_SEED;
      await transactionsPage.chooseAccount(EVERYDAY);
      await transactionsPage.chooseType(TRANSACTION_FILTERS.types.credits);
      await transactionsPage.search('a');

      await expect(transactionsPage.paginationInfo).toHaveText(showingText(credits.count, credits.count));
      await expect(transactionsPage.descriptions).toHaveText([...credits.descriptions]);
      await expect(transactionsPage.amounts).toHaveText([...credits.amounts]);
    },
  );

  test(
    'SB-10-TXN-005 [NEG] No matching transactions shows the no-results message',
    { tag: ['@feature', '@transactions', '@SB-10'] },
    async ({ transactionsPage }) => {
      await transactionsPage.chooseAccount(EVERYDAY);
      await transactionsPage.chooseType(TRANSACTION_FILTERS.types.debits);
      await transactionsPage.search(NO_MATCH_SEARCH);

      await expect(transactionsPage.rows).toHaveCount(0);
      await expect(transactionsPage.noResultsMessage()).toBeVisible();
      await expect(transactionsPage.paginationInfo).toHaveText(TRANSACTIONS_TEXT.noResultsCount);
    },
  );
});
