import { test, expect } from '../../../fixtures';
import {
  TRANSACTION_CATEGORY_DESC_PAGE1_FIRST_ROWS,
  TRANSACTION_DEFAULT_FIRST_DATE,
  TRANSACTION_RANGE,
  TRANSACTION_SORT_FIRST_ROWS,
  TRANSACTIONS,
  TRANSACTIONS_TEXT,
} from '../../../testData';
import { readCsvLines } from '../../../utils/csv';
import { parseAmount } from '../../../utils/transactions';
import type { SortColumn, TransactionsPage } from '../../../pages/TransactionsPage';

// Jira SB-11: View, Sort, Paginate and Export Transactions.
// Scenarios: doc/jira-sb-11-test-scenarios.md. Strategy: doc/jira-sb-11-test-strategy.md.
// Locators and observed behavior: doc/jira-sb-11-app-mapping.md.

type SortDirection = 'ascending' | 'descending';

// Values of one sort column for the rows on the current page.
async function readPageValues(transactionsPage: TransactionsPage, column: SortColumn): Promise<string[]> {
  if (column === 'category') return transactionsPage.readCategories();
  return (await transactionsPage.readAmountTexts()).map((text) => String(parseAmount(text)));
}

// Expected full order for a column: the same records, sorted in the stated direction.
function expectedOrder(values: string[], column: SortColumn, direction: SortDirection): string[] {
  const sorted =
    column === 'category'
      ? [...values].sort((a, b) => a.localeCompare(b))
      : [...values].sort((a, b) => Number(a) - Number(b));
  return direction === 'descending' ? sorted.reverse() : sorted;
}

test.describe('SB-11 Transactions: view, sort, paginate and export', () => {
  test.beforeEach(async ({ transactionsPage }) => {
    await transactionsPage.goto();
    await expect(transactionsPage.heading).toHaveText(TRANSACTIONS_TEXT.title);
  });

  test(
    'SB-11-TXN-001 [POS] Transactions table shows the five columns, sorted by date descending, with 10 rows and the total and range',
    { tag: ['@smoke', '@transactions', '@SB-11'] },
    async ({ transactionsPage }) => {
      await expect(transactionsPage.columnHeaders).toHaveText([...TRANSACTIONS_TEXT.headers]);
      await expect(transactionsPage.dateHeader).toHaveAttribute('aria-sort', 'descending');
      await expect(transactionsPage.rows).toHaveCount(TRANSACTIONS.pageSize);
      await expect(transactionsPage.dates.first()).toHaveText(TRANSACTION_DEFAULT_FIRST_DATE);
      await expect(transactionsPage.rangeInfo).toHaveText(TRANSACTION_RANGE.page1);
    },
  );

  test(
    'SB-11-TXN-002 [POS] Sorting by Category and by Amount works in both directions across all 18 records',
    { tag: ['@sanity', '@transactions', '@SB-11'] },
    async ({ transactionsPage }) => {
      const cases: { column: 'category' | 'amount'; direction: SortDirection }[] = [
        { column: 'category', direction: 'descending' },
        { column: 'category', direction: 'ascending' },
        { column: 'amount', direction: 'descending' },
        { column: 'amount', direction: 'ascending' },
      ];

      for (const { column, direction } of cases) {
        await transactionsPage.clickSort(column);
        await expect(transactionsPage.sortHeader(column)).toHaveAttribute('aria-sort', direction);

        // Page 1 starts with the expected rows.
        const firstRows = TRANSACTION_SORT_FIRST_ROWS[column][direction];
        const pageOne = await readPageValues(transactionsPage, column);
        expect(pageOne.slice(0, firstRows.length)).toEqual(
          column === 'amount' ? firstRows.map((text) => String(parseAmount(text))) : [...firstRows],
        );
        await expect(transactionsPage.rangeInfo).toHaveText(TRANSACTION_RANGE.page1);

        // Page 2 continues the same order, so the sort covers all 18 records.
        await transactionsPage.goToNextPage();
        await expect(transactionsPage.rangeInfo).toHaveText(TRANSACTION_RANGE.page2);
        const pageTwo = await readPageValues(transactionsPage, column);
        const everything = [...pageOne, ...pageTwo];
        expect(everything).toHaveLength(TRANSACTIONS.total);
        expect(everything).toEqual(expectedOrder(everything, column, direction));

        // Return to page 1 before the next sort.
        await transactionsPage.goToPreviousPage();
        await expect(transactionsPage.rangeInfo).toHaveText(TRANSACTION_RANGE.page1);
      }
    },
  );

  test(
    'SB-11-TXN-003 [POS] Next and Previous move between pages, highlight the current page and update the range text',
    { tag: ['@sanity', '@transactions', '@SB-11'] },
    async ({ transactionsPage }) => {
      await expect(transactionsPage.activePage).toHaveText('1');

      await transactionsPage.goToNextPage();
      await expect(transactionsPage.rangeInfo).toHaveText(TRANSACTION_RANGE.page2);
      await expect(transactionsPage.rows).toHaveCount(TRANSACTIONS.total - TRANSACTIONS.pageSize);
      await expect(transactionsPage.activePage).toHaveText('2');
      await expect(transactionsPage.nextButton).toBeDisabled();
      await expect(transactionsPage.previousButton).toBeEnabled();

      await transactionsPage.goToPreviousPage();
      await expect(transactionsPage.rangeInfo).toHaveText(TRANSACTION_RANGE.page1);
      await expect(transactionsPage.activePage).toHaveText('1');
    },
  );

  test(
    'SB-11-TXN-004 [POS] Download CSV downloads `transactions.csv` with all 18 transaction records',
    { tag: ['@feature', '@transactions', '@SB-11'] },
    async ({ transactionsPage }) => {
      const download = await transactionsPage.downloadCsv();
      expect(download.suggestedFilename()).toBe(TRANSACTIONS.csvFileName);

      const lines = readCsvLines(await download.path());
      expect(lines[0]).toBe(TRANSACTIONS.csvHeader);
      // Every record, not only the 10 on page 1: one data row per transaction.
      expect(lines.length - 1).toBe(TRANSACTIONS.total);
    },
  );

  test(
    'SB-11-TXN-005 [EDGE] Clicking a sort header while on page 2 returns the table to page 1 with the new sort applied',
    { tag: ['@feature', '@transactions', '@SB-11'] },
    async ({ transactionsPage, page }) => {
      const problems: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
      });

      await transactionsPage.goToNextPage();
      await expect(transactionsPage.rangeInfo).toHaveText(TRANSACTION_RANGE.page2);

      await transactionsPage.clickSort('category');

      await expect(transactionsPage.rangeInfo).toHaveText(TRANSACTION_RANGE.page1);
      await expect(transactionsPage.activePage).toHaveText('1');
      await expect(transactionsPage.sortHeader('category')).toHaveAttribute('aria-sort', 'descending');
      await expect(transactionsPage.dateHeader).toHaveAttribute('aria-sort', 'none');
      const [first, second, third] = TRANSACTION_CATEGORY_DESC_PAGE1_FIRST_ROWS.categories;
      await expect(transactionsPage.categories.nth(0)).toHaveText(first);
      await expect(transactionsPage.categories.nth(1)).toHaveText(second);
      await expect(transactionsPage.categories.nth(2)).toHaveText(third);
      const [firstDate, secondDate, thirdDate] = TRANSACTION_CATEGORY_DESC_PAGE1_FIRST_ROWS.dates;
      await expect(transactionsPage.dates.nth(0)).toHaveText(firstDate);
      await expect(transactionsPage.dates.nth(1)).toHaveText(secondDate);
      await expect(transactionsPage.dates.nth(2)).toHaveText(thirdDate);

      expect(problems).toEqual([]);
    },
  );
});
