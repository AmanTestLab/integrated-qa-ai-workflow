import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { DataTable } from './components/DataTable';
import { ROUTES } from '../testData';

export type TypeFilter = 'All' | 'Credits' | 'Debits';

export class TransactionsPage extends BasePage {
  readonly search: Locator;
  readonly accountSelect: Locator;
  readonly previousPage: Locator;
  readonly nextPage: Locator;
  readonly table: DataTable;

  constructor(page: Page) {
    super(page);
    this.search = page.getByTestId('all-txn-search-input');
    this.accountSelect = page.getByTestId('all-txn-account-select');
    this.previousPage = page.getByTestId('all-txn-pagination-prev');
    this.nextPage = page.getByTestId('all-txn-pagination-next');
    this.table = new DataTable(page);
  }

  async open(): Promise<void> {
    await super.open(ROUTES.transactions);
  }

  typeFilter(filter: TypeFilter): Locator {
    return this.page.getByRole('button', { name: filter, exact: true });
  }

  async chooseAccount(accountName: string): Promise<void> {
    await this.accountSelect.click();
    await this.page.getByRole('option', { name: accountName, exact: true }).click();
  }
}
