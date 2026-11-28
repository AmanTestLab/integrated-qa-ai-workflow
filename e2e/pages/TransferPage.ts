import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES, TRANSFER_MEMO_PLACEHOLDER } from '../testData';

export class TransferPage extends BasePage {
  readonly fromSelect: Locator;
  readonly toSelect: Locator;
  readonly amount: Locator;
  readonly memo: Locator;
  readonly review: Locator;
  readonly cancel: Locator;
  readonly confirm: Locator;

  constructor(page: Page) {
    super(page);
    this.fromSelect = page.getByTestId('transfer-from-select');
    this.toSelect = page.getByTestId('transfer-to-select');
    this.amount = page.getByTestId('transfer-amount-input');
    this.memo = page.getByPlaceholder(TRANSFER_MEMO_PLACEHOLDER);
    this.review = page.getByTestId('review-transfer-btn');
    this.cancel = page.getByRole('button', { name: 'Cancel' }).first();
    this.confirm = page.getByRole('button', { name: 'Confirm Transfer' });
  }

  async open(): Promise<void> {
    await super.open(ROUTES.transfer);
  }

  async chooseFrom(accountName: string): Promise<void> {
    await this.fromSelect.click();
    await this.page.getByRole('option', { name: new RegExp(accountName) }).click();
  }

  async chooseTo(accountName: string): Promise<void> {
    await this.toSelect.click();
    await this.page.getByRole('option', { name: new RegExp(accountName) }).click();
  }
}
