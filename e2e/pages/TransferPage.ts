import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

// Transfer between own accounts (/bank/transfer). Locators from doc/jira-sb-5-verification-2026-12-01-2357.md.
export class TransferPage extends BasePage {
  readonly fromSelect: Locator;
  readonly fromOptions: Locator;
  readonly toSelect: Locator;
  readonly toOptions: Locator;
  readonly amountInput: Locator;
  readonly reviewButton: Locator;
  readonly confirmButton: Locator;

  constructor(page: Page) {
    super(page);
    this.fromSelect = page.getByTestId('transfer-from-select');
    this.fromOptions = page.getByTestId('transfer-from-option');
    this.toSelect = page.getByTestId('transfer-to-select');
    this.toOptions = page.getByTestId('transfer-to-option');
    this.amountInput = page.getByTestId('transfer-amount-input');
    this.reviewButton = page.getByTestId('review-transfer-btn');
    this.confirmButton = page.getByTestId('confirm-transfer-btn');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.transfer);
    await expect(this.reviewButton).toBeVisible();
  }

  // Fills the form for today's date, reviews and confirms.
  async transferToday(fromAccount: string, toAccount: string, amount: string): Promise<void> {
    await this.fromSelect.click();
    await this.fromOptions.filter({ hasText: fromAccount }).click();
    await this.toSelect.click();
    await this.toOptions.filter({ hasText: toAccount }).click();
    await this.amountInput.fill(amount);
    await this.reviewButton.click();
    await this.confirmButton.click();
  }
}
