import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { DataTable } from './components/DataTable';
import { parseMoney } from '../utils/money';
import { ROUTES } from '../testData';

export class AccountsPage extends BasePage {
  readonly table: DataTable;
  readonly heading: Locator;
  readonly subtitle: Locator;
  readonly addAccountButton: Locator;
  readonly frozenNotice: Locator;
  readonly columnHeaders: Locator;

  constructor(page: Page) {
    super(page);
    this.table = new DataTable(page);
    this.heading = page.getByTestId('accounts-page-titles');
    this.subtitle = page.getByText('Manage your accounts and view transaction history.');
    this.addAccountButton = page.getByTestId('add-account-btn1');
    this.frozenNotice = page.getByText('Account Frozen:');
    this.columnHeaders = page.getByRole('table').first().getByRole('columnheader');
  }

  async open(): Promise<void> {
    await super.open(ROUTES.accounts);
  }

  async balanceOf(accountName: string): Promise<number> {
    return parseMoney(await this.table.rowContaining(accountName).innerText());
  }

  rowFor(accountName: string): Locator {
    return this.table.rowContaining(accountName);
  }

  viewButton(accountName: string): Locator {
    return this.rowFor(accountName).getByTestId('view-account-btn');
  }

  // Edit and delete buttons have accessible names "Edit <name>" and "Delete <name>".
  editButton(accountName: string): Locator {
    return this.page.getByRole('button', { name: `Edit ${accountName}`, exact: true });
  }

  deleteButton(accountName: string): Locator {
    return this.page.getByRole('button', { name: `Delete ${accountName}`, exact: true });
  }
}
