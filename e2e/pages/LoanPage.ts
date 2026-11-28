import type { Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { DataTable } from './components/DataTable';
import { ROUTES } from '../testData';

export class LoanPage extends BasePage {
  readonly table: DataTable;

  constructor(page: Page) {
    super(page);
    this.table = new DataTable(page);
  }

  async open(): Promise<void> {
    await super.open(ROUTES.applyLoan);
  }
}
