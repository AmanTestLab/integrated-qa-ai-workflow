import { test, expect } from '../../../fixtures';
import { EMPTY_STORAGE_STATE } from '../../../auth/roles';
import {
  LOGIN_TEXT,
  RECENT_TRANSACTIONS,
  RECENT_TRANSACTION_ROWS,
  RECENT_TRANSACTIONS_DEFECT_REASON,
  RECENT_TRANSACTIONS_TEXT,
  URL_PATTERNS,
} from '../../../testData';

// Jira SB-6: View Recent Transactions.
// Scenarios: doc/jira-sb-6-test-scenarios.md. Strategy: doc/jira-sb-6-test-strategy.md.

test.describe('SB-6 Recent Transactions, standard user', () => {
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.goto();
  });

  test(
    'SB-6-DASH-001 [POS] Dashboard shows the Recent Transactions section and required columns',
    { tag: ['@smoke', '@dashboard', '@SB-6'] },
    async ({ dashboardPage }) => {
      await expect(dashboardPage.recentTransactionsHeading).toHaveText(RECENT_TRANSACTIONS_TEXT.heading);
      await expect(dashboardPage.recentTransactionsTable).toBeVisible();
      await expect(dashboardPage.recentTransactionHeaders).toHaveText(RECENT_TRANSACTIONS_TEXT.headers);
    },
  );

  test(
    'SB-6-DASH-002 [POS] Each recent transaction shows its date, description, category, and amount',
    { tag: ['@sanity', '@dashboard', '@SB-6'] },
    async ({ dashboardPage }) => {
      await expect(dashboardPage.recentTransactionRows).toHaveCount(RECENT_TRANSACTION_ROWS.length);

      for (const transaction of RECENT_TRANSACTION_ROWS) {
        const row = dashboardPage.recentTransactionRow(transaction.description);
        await expect(row).toHaveCount(1);
        await expect(dashboardPage.transactionDate(row)).toHaveText(transaction.date);
        await expect(dashboardPage.transactionDescription(row)).toHaveText(transaction.description);
        await expect(dashboardPage.transactionCategory(row, transaction.category)).toHaveText(transaction.category);
        await expect(dashboardPage.transactionAmount(row)).toHaveText(transaction.amount);
      }
    },
  );

  test(
    'SB-6-DASH-003 [POS] Income and expense amounts show the appropriate sign',
    { tag: ['@sanity', '@dashboard', '@SB-6'] },
    async ({ dashboardPage }) => {
      for (const transaction of RECENT_TRANSACTION_ROWS) {
        const row = dashboardPage.recentTransactionRow(transaction.description);
        const expectedSign = transaction.type === 'income' ? /^\+/ : /^-/;
        await expect(dashboardPage.transactionAmount(row)).toHaveText(expectedSign);
      }
    },
  );

  test(
    'SB-6-DASH-004 [POS] Transaction category labels match their transaction categories',
    { tag: ['@sanity', '@dashboard', '@SB-6'] },
    async ({ dashboardPage }) => {
      for (const transaction of RECENT_TRANSACTION_ROWS) {
        const row = dashboardPage.recentTransactionRow(transaction.description);
        await expect(dashboardPage.transactionCategory(row, transaction.category)).toHaveText(transaction.category);
      }
    },
  );

  test(
    'SB-6-DASH-005 [POS] Income transactions are visually distinct from expenses',
    { tag: ['@sanity', '@dashboard', '@SB-6'] },
    async ({ dashboardPage }) => {
      const incomeRow = dashboardPage.recentTransactionRow(RECENT_TRANSACTIONS.income.description);
      const expenseRow = dashboardPage.recentTransactionRow(RECENT_TRANSACTIONS.groceries.description);
      const incomeAmount = dashboardPage.transactionAmount(incomeRow);
      const expenseAmount = dashboardPage.transactionAmount(expenseRow);

      await expect(incomeAmount).toBeVisible();
      await expect(expenseAmount).toBeVisible();
      const incomeColor = await incomeAmount.evaluate((element) => getComputedStyle(element).color);
      const expenseColor = await expenseAmount.evaluate((element) => getComputedStyle(element).color);
      expect(incomeColor).not.toBe(expenseColor);
    },
  );

  test(
    'SB-6-DASH-006 [POS] View All opens the requested complete transaction history',
    { tag: ['@smoke', '@dashboard', '@SB-6', '@defect-check'] },
    async ({ page, dashboardPage }) => {
      await expect(dashboardPage.viewAllTransactionsButton).toBeVisible();
      test.fail(true, RECENT_TRANSACTIONS_DEFECT_REASON);

      await dashboardPage.openAllTransactions();

      await expect(page).toHaveURL(URL_PATTERNS.requestedTransactionHistory);
    },
  );
});

test.describe('SB-6 dashboard transactions, signed out', () => {
  test.use({ storageState: EMPTY_STORAGE_STATE });

  test(
    'SB-6-DASH-008 [SEC] Signed-out visitor cannot read dashboard transactions',
    { tag: ['@sanity', '@dashboard', '@security', '@SB-6'] },
    async ({ page, dashboardPage, loginPage }) => {
      await dashboardPage.openDashboardRoute();

      await expect(page).toHaveURL(URL_PATTERNS.login);
      await expect(loginPage.title).toHaveText(LOGIN_TEXT.title);
      await expect(dashboardPage.recentTransactionRows).toHaveCount(0);
    },
  );
});
