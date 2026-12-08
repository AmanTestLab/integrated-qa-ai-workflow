import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

// Transactions (/bank/transactions): search, account and type filters, and pagination.
// Locators from doc/jira-sb-10-app-mapping.md.
export class TransactionsPage extends BasePage {
  readonly heading: Locator;
  readonly filterBar: Locator;
  readonly searchInput: Locator;
  readonly accountTrigger: Locator;
  readonly accountOptions: Locator;
  readonly typeGroup: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly descriptions: Locator;
  readonly amounts: Locator;
  readonly countLine: Locator;
  readonly noMatchMessage: Locator;
  readonly nextPageButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByTestId('transactions-page-title');
    this.filterBar = page.getByTestId('all-transactions-filter-bar');
    this.searchInput = page.getByTestId('all-txn-search-input');
    this.accountTrigger = page.getByTestId('all-txn-account-select');
    this.accountOptions = page.getByTestId('all-txn-account-option');
    this.typeGroup = page.getByRole('group', { name: 'Filter by transaction type' });
    this.table = page.getByTestId('all-transactions-table');
    this.rows = page.getByTestId('all-txn-row');
    this.descriptions = page.getByTestId('all-txn-description');
    this.amounts = page.getByTestId('all-txn-amount');
    this.countLine = page.getByTestId('all-txn-pagination-info');
    this.noMatchMessage = page.getByTestId('no-all-transactions-message');
    this.nextPageButton = page.getByTestId('all-txn-pagination-next');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.transactions);
    await expect(this.heading).toBeVisible();
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
  }

  async selectAccount(name: string): Promise<void> {
    await this.accountTrigger.click();
    await this.accountOptions.filter({ hasText: name }).click();
  }

  async selectType(label: string): Promise<void> {
    await this.typeGroup.getByRole('button', { name: label, exact: true }).click();
  }

  typeButton(label: string): Locator {
    return this.typeGroup.getByRole('button', { name: label, exact: true });
  }
}
