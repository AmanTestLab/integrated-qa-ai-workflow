import { type Download, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

export type SortColumn = 'date' | 'category' | 'amount';

// Transactions (/bank/transactions). Locators from doc/jira-sb-11-app-mapping.md.
// Sorting, paging and CSV export are client-side; no request is made by these actions.
export class TransactionsPage extends BasePage {
  readonly heading: Locator;
  readonly table: Locator;
  readonly columnHeaders: Locator;
  readonly dateHeader: Locator;
  readonly rows: Locator;
  readonly dates: Locator;
  readonly categories: Locator;
  readonly amounts: Locator;
  readonly rangeInfo: Locator;
  readonly pagination: Locator;
  readonly activePage: Locator;
  readonly previousButton: Locator;
  readonly nextButton: Locator;
  readonly downloadCsvButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByTestId('transactions-page-title');
    this.table = page.getByTestId('all-transactions-table');
    this.columnHeaders = this.table.getByRole('columnheader');
    this.dateHeader = page.getByTestId('all-txn-sort-date-header');
    this.rows = page.getByTestId('all-txn-row');
    this.dates = page.getByTestId('all-txn-date');
    this.categories = page.getByTestId('all-txn-category-badge');
    this.amounts = page.getByTestId('all-txn-amount');
    this.rangeInfo = page.getByTestId('all-txn-pagination-info');
    this.pagination = page.getByTestId('all-txn-pagination-controls');
    this.activePage = this.pagination.locator('[aria-current="page"]');
    this.previousButton = page.getByTestId('all-txn-pagination-prev');
    this.nextButton = page.getByTestId('all-txn-pagination-next');
    this.downloadCsvButton = page.getByTestId('download-all-transactions-btn');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.transactions);
  }

  sortHeader(column: SortColumn): Locator {
    return this.page.getByTestId(`all-txn-sort-${column}-header`);
  }

  async clickSort(column: SortColumn): Promise<void> {
    await this.sortHeader(column).click();
  }

  async goToNextPage(): Promise<void> {
    await this.nextButton.click();
  }

  async goToPreviousPage(): Promise<void> {
    await this.previousButton.click();
  }

  // Category and amount texts of the rows on the current page, in display order.
  readCategories(): Promise<string[]> {
    return this.categories.allInnerTexts().then((texts) => texts.map((text) => text.trim()));
  }

  readAmountTexts(): Promise<string[]> {
    return this.amounts.allInnerTexts().then((texts) => texts.map((text) => text.trim()));
  }

  async downloadCsv(): Promise<Download> {
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.downloadCsvButton.click(),
    ]);
    return download;
  }
}
