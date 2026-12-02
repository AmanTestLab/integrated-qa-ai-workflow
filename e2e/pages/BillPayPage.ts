import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

export type BillPaymentForm = {
  fromAccount?: string;
  biller?: string;
  amount?: string;
  date?: string;
  memo?: string;
};

// Bill payment (/bank/bill-pay and /bank/bill-pay/confirmation). Locators from
// doc/jira-sb-5-verification-2026-12-01-2357.md and doc/jira-sb-7-verification-2026-12-02-2215.md.
export class BillPayPage extends BasePage {
  readonly heading: Locator;
  readonly fromSelect: Locator;
  readonly fromOptions: Locator;
  readonly billerSearch: Locator;
  readonly billerOptions: Locator;
  readonly billerNoResults: Locator;
  readonly billerSelectedSummary: Locator;
  readonly amountInput: Locator;
  readonly dateInput: Locator;
  readonly memoInput: Locator;
  readonly reviewButton: Locator;
  readonly error: Locator;
  readonly dialog: Locator;
  readonly dialogSummary: Locator;
  readonly confirmButton: Locator;
  readonly cancelDialogButton: Locator;
  readonly successHeading: Locator;
  readonly referenceId: Locator;
  readonly confirmedFromAccount: Locator;
  readonly confirmedBiller: Locator;
  readonly confirmedAmount: Locator;
  readonly confirmedDate: Locator;
  readonly confirmedMemo: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByTestId('bill-pay-page-title');
    this.fromSelect = page.getByTestId('bill-pay-from-select');
    this.fromOptions = page.getByTestId('bill-pay-from-option');
    this.billerSearch = page.getByTestId('biller-search-input');
    this.billerOptions = page.getByTestId('biller-option');
    this.billerNoResults = page.getByTestId('biller-search-no-results');
    this.billerSelectedSummary = page.getByTestId('biller-selected-summary');
    this.amountInput = page.getByTestId('bill-amount-input');
    this.dateInput = page.getByTestId('bill-payment-date-input');
    this.memoInput = page.getByTestId('bill-memo-input');
    this.reviewButton = page.getByTestId('review-bill-btn');
    this.error = page.getByTestId('bill-pay-error');
    this.dialog = page.getByRole('dialog');
    this.dialogSummary = page.getByTestId('bill-confirm-summary');
    this.confirmButton = page.getByTestId('confirm-bill-btn');
    this.cancelDialogButton = page.getByTestId('cancel-confirm-bill-btn');
    this.successHeading = page.getByTestId('bill-pay-success-heading');
    this.referenceId = page.getByTestId('bill-pay-ref-id');
    this.confirmedFromAccount = page.getByTestId('confirm-from-account');
    this.confirmedBiller = page.getByTestId('confirm-biller');
    this.confirmedAmount = page.getByTestId('confirm-amount');
    this.confirmedDate = page.getByTestId('confirm-payment-date');
    this.confirmedMemo = page.getByTestId('confirm-memo');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.billPay);
    await expect(this.reviewButton).toBeVisible();
  }

  async selectFromAccount(account: string): Promise<void> {
    await this.fromSelect.click();
    await this.fromOptions.filter({ hasText: account }).click();
  }

  // Searches the biller field and picks the first match, or opens the list when no text is given.
  async searchBiller(text: string): Promise<void> {
    await this.billerSearch.click();
    await this.billerSearch.fill(text);
  }

  async selectBiller(biller: string): Promise<void> {
    await this.billerSearch.click();
    await this.billerOptions.filter({ hasText: biller }).click();
  }

  // Fills only the fields that are given.
  async fillForm(form: BillPaymentForm): Promise<void> {
    if (form.fromAccount) await this.selectFromAccount(form.fromAccount);
    if (form.biller) await this.selectBiller(form.biller);
    if (form.amount !== undefined) await this.amountInput.fill(form.amount);
    if (form.date) await this.dateInput.fill(form.date);
    if (form.memo) await this.memoInput.fill(form.memo);
  }

  async review(form: BillPaymentForm): Promise<void> {
    await this.fillForm(form);
    await this.reviewButton.click();
  }

  async reviewAndConfirm(form: BillPaymentForm): Promise<void> {
    await this.review(form);
    await this.confirmButton.click();
  }

  // Pays a biller on the default payment date (today), reviews and confirms.
  async payToday(fromAccount: string, biller: string, amount: string): Promise<void> {
    await this.reviewAndConfirm({ fromAccount, biller, amount });
  }

  // Native validity state of an input (the browser's own check, for min values).
  validity(input: Locator): Promise<{ rangeUnderflow: boolean; message: string }> {
    return input.evaluate((element: HTMLInputElement) => ({
      rangeUnderflow: element.validity.rangeUnderflow,
      message: element.validationMessage,
    }));
  }
}
