import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

// Bill payment (/bank/bill-pay). Locators from doc/jira-sb-5-verification-2026-12-01-2357.md.
export class BillPayPage extends BasePage {
  readonly fromSelect: Locator;
  readonly fromOptions: Locator;
  readonly billerSearch: Locator;
  readonly billerOptions: Locator;
  readonly amountInput: Locator;
  readonly reviewButton: Locator;
  readonly confirmButton: Locator;

  constructor(page: Page) {
    super(page);
    this.fromSelect = page.getByTestId('bill-pay-from-select');
    this.fromOptions = page.getByTestId('bill-pay-from-option');
    this.billerSearch = page.getByTestId('biller-search-input');
    this.billerOptions = page.getByTestId('biller-option');
    this.amountInput = page.getByTestId('bill-amount-input');
    this.reviewButton = page.getByTestId('review-bill-btn');
    this.confirmButton = page.getByTestId('confirm-bill-btn');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.billPay);
    await expect(this.reviewButton).toBeVisible();
  }

  // Pays a biller on the default payment date (today), reviews and confirms.
  async payToday(fromAccount: string, biller: string, amount: string): Promise<void> {
    await this.fromSelect.click();
    await this.fromOptions.filter({ hasText: fromAccount }).click();
    await this.billerSearch.click();
    await this.billerOptions.filter({ hasText: biller }).click();
    await this.amountInput.fill(amount);
    await this.reviewButton.click();
    await this.confirmButton.click();
  }
}
