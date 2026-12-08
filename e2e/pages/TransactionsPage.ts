import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { AppShell } from './components/AppShell';
import { ROUTES, TRANSACTIONS_TEXT } from '../testData';

// Transactions (/bank/transactions): all activity with the search, account and type filters.
// Locators from doc/jira-sb-10-app-mapping.md (test IDs seen in the live app).
export class TransactionsPage extends BasePage {
  readonly shell: AppShell;
  readonly pageTitle: Locator;
  readonly filterBar: Locator;
  readonly searchInput: Locator;
  readonly accountSelect: Locator;
  readonly typeGroup: Locator;
  readonly tableWrapper: Locator;
  readonly rows: Locator;
  readonly dates: Locator;
  readonly descriptions: Locator;
  readonly amounts: Locator;
  readonly paginationInfo: Locator;

  constructor(page: Page) {
    super(page);
    this.shell = new AppShell(page);
    this.pageTitle = page.getByTestId('transactions-page-title');
    this.filterBar = page.getByTestId('all-transactions-filter-bar');
    this.searchInput = page.getByTestId('all-txn-search-input');
    this.accountSelect = page.getByTestId('all-txn-account-select');
    this.typeGroup = page.getByTestId('all-txn-type-filter');
    this.tableWrapper = page.getByTestId('all-transactions-table-wrapper');
    this.rows = page.getByTestId('all-txn-row');
    this.dates = page.getByTestId('all-txn-date');
    this.descriptions = page.getByTestId('all-txn-description');
    this.amounts = page.getByTestId('all-txn-amount');
    this.paginationInfo = page.getByTestId('all-txn-pagination-info');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.transactions);
    await expect(this.pageTitle).toHaveText(TRANSACTIONS_TEXT.pageTitle);
  }

  async search(text: string): Promise<void> {
    await this.searchInput.fill(text);
  }

  async chooseAccount(name: string): Promise<void> {
    await this.accountSelect.click();
    await this.page.getByRole('option', { name, exact: true }).click();
  }

  typeButton(name: string): Locator {
    return this.typeGroup.getByRole('button', { name, exact: true });
  }

  async chooseType(name: string): Promise<void> {
    await this.typeButton(name).click();
  }

  // Rows on the current page that do not mention the given account name.
  rowsOutsideAccount(name: string): Locator {
    return this.rows.filter({ hasNotText: name });
  }

  noResultsMessage(): Locator {
    return this.tableWrapper.getByText(TRANSACTIONS_TEXT.noMatch, { exact: true });
  }
}
