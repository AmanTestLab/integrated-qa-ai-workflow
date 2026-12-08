import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES, TXN_FILTER_TEXT } from '../testData';

// Transactions list (/bank/transactions): description search, account and type filters, table and pagination.
// Locators from doc/jira-sb-10-app-mapping.md (test IDs read from the live page).
export class TransactionsPage extends BasePage {
  readonly title: Locator;
  readonly searchInput: Locator;
  readonly accountSelect: Locator;
  readonly accountOptions: Locator;
  readonly accountValue: Locator;
  readonly typeFilter: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly paginationInfo: Locator;
  readonly noResultsRow: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('transactions-page-title');
    this.searchInput = page.getByTestId('all-txn-search-input');
    this.accountSelect = page.getByTestId('all-txn-account-select');
    this.accountOptions = page.getByTestId('all-txn-account-option');
    // The selected value only; the trigger's text also holds the chevron icon.
    this.accountValue = this.accountSelect.locator('[data-slot="select-value"]');
    this.typeFilter = page.getByTestId('all-txn-type-filter');
    this.table = page.getByTestId('all-transactions-table');
    this.rows = page.getByTestId('all-txn-row');
    this.paginationInfo = page.getByTestId('all-txn-pagination-info');
    this.noResultsRow = page.getByText(TXN_FILTER_TEXT.noResultsRow, { exact: true });
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.transactions);
    await expect(this.title).toHaveText('Transactions');
  }

  // The search field filters as the text is entered. Passing '' clears it.
  async search(text: string): Promise<void> {
    await this.searchInput.fill(text);
  }

  async chooseAccount(accountName: string): Promise<void> {
    await this.accountSelect.click();
    await this.accountOptions.filter({ hasText: accountName }).click();
  }

  async chooseType(label: string): Promise<void> {
    await this.typeButton(label).click();
  }

  typeButton(label: string): Locator {
    return this.typeFilter.getByRole('button', { name: label, exact: true });
  }

  // The rows whose Account cell is not the given account name (should be none after an account filter).
  rowsNotFor(accountName: string): Locator {
    return this.rows.filter({ hasNotText: accountName });
  }

  rowsWithDescription(description: string): Locator {
    return this.rows.filter({ hasText: description });
  }

  // The cells of one row, in column order: date, account, description, category, amount.
  rowCell(index: number, column: 'date' | 'account' | 'description' | 'category' | 'amount'): Locator {
    const cells = this.rows.nth(index).locator('td');
    const position = { date: 0, account: 1, description: 2, category: 3, amount: 4 }[column];
    return cells.nth(position);
  }
}
