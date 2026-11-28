import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

export class BillPayPage extends BasePage {
  readonly fromSelect: Locator;
  readonly billerSearch: Locator;
  readonly amount: Locator;
  readonly review: Locator;

  constructor(page: Page) {
    super(page);
    this.fromSelect = page.getByTestId('bill-pay-from-select');
    this.billerSearch = page.getByTestId('biller-search-input');
    this.amount = page.getByTestId('bill-amount-input');
    this.review = page.getByTestId('review-bill-btn');
  }

  async open(): Promise<void> {
    await super.open(ROUTES.billPay);
  }

  async chooseBiller(name: string): Promise<void> {
    await this.billerSearch.click();
    await this.page.getByRole('option', { name: new RegExp(name) }).click();
  }
}
