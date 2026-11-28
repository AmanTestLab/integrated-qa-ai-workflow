import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

export class SendMoneyPage extends BasePage {
  readonly fromSelect: Locator;
  readonly payeeSelect: Locator;
  readonly amount: Locator;
  readonly note: Locator;
  readonly review: Locator;

  constructor(page: Page) {
    super(page);
    this.fromSelect = page.getByTestId('send-from-account-select');
    this.payeeSelect = page.getByTestId('payee-select');
    this.amount = page.getByTestId('send-amount-input');
    this.note = page.getByTestId('send-note-input');
    this.review = page.getByTestId('review-send-btn');
  }

  async open(): Promise<void> {
    await super.open(ROUTES.sendMoney);
  }
}
