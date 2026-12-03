import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

// Send Money (/bank/send-money), its review dialog and confirmation page.
// Locators from doc/jira-sb-9-app-mapping.md.
export class SendMoneyPage extends BasePage {
  readonly root: Locator;
  readonly title: Locator;
  readonly form: Locator;
  readonly fromSelect: Locator;
  readonly fromOptions: Locator;
  readonly fromValue: Locator;
  readonly payeeSelect: Locator;
  readonly payeeValue: Locator;
  readonly payeeOptions: Locator;
  readonly addPayeeButton: Locator;
  readonly amountInput: Locator;
  readonly noteInput: Locator;
  readonly reviewButton: Locator;
  readonly cancelLink: Locator;
  readonly error: Locator;

  readonly confirmDialog: Locator;
  readonly confirmSummary: Locator;
  readonly confirmButton: Locator;
  readonly cancelConfirmButton: Locator;

  readonly confirmationPage: Locator;
  readonly successHeading: Locator;
  readonly referenceId: Locator;
  readonly confirmedAmount: Locator;

  constructor(page: Page) {
    super(page);
    this.root = page.getByTestId('send-money-page');
    this.title = page.getByTestId('send-money-page-title');
    this.form = page.getByTestId('send-money-form');
    this.fromSelect = page.getByTestId('send-from-account-select');
    this.fromOptions = page.getByTestId('send-from-option');
    // The value span inside each trigger; the trigger's own text also holds a hidden arrow glyph.
    this.fromValue = this.fromSelect.locator('[data-slot="select-value"]');
    this.payeeSelect = page.getByTestId('payee-select');
    this.payeeValue = this.payeeSelect.locator('[data-slot="select-value"]');
    this.payeeOptions = page.getByTestId('payee-select-option');
    this.addPayeeButton = page.getByTestId('add-payee-btn');
    this.amountInput = page.getByTestId('send-amount-input');
    this.noteInput = page.getByTestId('send-note-input');
    this.reviewButton = page.getByTestId('review-send-btn');
    this.cancelLink = page.getByTestId('cancel-send-btn');
    this.error = page.getByTestId('send-money-error');

    this.confirmDialog = page.getByTestId('send-money-confirm-dialog');
    this.confirmSummary = page.getByTestId('send-confirm-summary');
    this.confirmButton = page.getByTestId('confirm-send-btn');
    this.cancelConfirmButton = page.getByTestId('cancel-confirm-send-btn');

    this.confirmationPage = page.getByTestId('send-money-confirmation-page');
    this.successHeading = page.getByTestId('send-success-heading');
    this.referenceId = page.getByTestId('send-ref-id');
    this.confirmedAmount = page.getByTestId('confirm-amount');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.sendMoney);
    await expect(this.reviewButton).toBeVisible();
  }

  // Text inside the page root, for copy that has no test ID (subtitle).
  rootText(value: string): Locator {
    return this.root.getByText(value, { exact: true });
  }

  // The `$` prefix shown inside the Amount field.
  currencyPrefix(symbol: string): Locator {
    return this.form.getByText(symbol, { exact: true });
  }

  // Text inside the confirmation page, for copy that has no test ID.
  confirmationText(value: string): Locator {
    return this.confirmationPage.getByText(value, { exact: true });
  }

  async openFromOptions(): Promise<void> {
    await this.fromSelect.click();
  }

  async closeOptions(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }

  async openPayeeOptions(): Promise<void> {
    await this.payeeSelect.click();
  }

  async selectFromAccount(name: string): Promise<void> {
    await this.fromSelect.click();
    await this.fromOptions.filter({ hasText: name }).click();
  }

  async selectPayee(name: string): Promise<void> {
    await this.payeeSelect.click();
    await this.payeeOptions.filter({ hasText: name }).click();
  }

  // Fills the form; the payee and note are optional so validation can be exercised.
  async fillSend(details: { fromAccount: string; payee?: string; amount: string; note?: string }): Promise<void> {
    await this.selectFromAccount(details.fromAccount);
    if (details.payee) await this.selectPayee(details.payee);
    await this.amountInput.fill(details.amount);
    if (details.note) await this.noteInput.fill(details.note);
  }

  async review(): Promise<void> {
    await this.reviewButton.click();
  }

  async confirm(): Promise<void> {
    await this.confirmButton.click();
  }
}
