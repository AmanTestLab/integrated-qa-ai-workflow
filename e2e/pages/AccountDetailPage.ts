import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { DataTable } from './components/DataTable';
import { ROUTES } from '../testData';

// Account detail page (/accounts/<id>): header, transactions for one account, and the not-found state.
export class AccountDetailPage extends BasePage {
  readonly search: Locator;
  readonly table: DataTable;
  readonly summary: Locator;
  readonly notFoundHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.search = page.getByTestId('txn-search-inputs');
    this.table = new DataTable(page);
    this.summary = page.getByText(/Showings \d+\D+\d+ of \d+/);
    this.notFoundHeading = page.getByRole('heading', { name: 'Account not found' });
  }

  async openAccount(accountId: string): Promise<void> {
    await super.open(`${ROUTES.accounts}/${accountId}`);
  }
}
