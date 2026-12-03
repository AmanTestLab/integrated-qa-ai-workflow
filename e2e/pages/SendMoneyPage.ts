import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

export type SendDetails = {
  from?: string;
  payee?: string;
  amount?: string;
  note?: string;
};

// Send money to an external payee (/bank/send-money) and its confirmation page
// (/bank/send-money/confirmation). Locators from doc/jira-sb-9-app-mapping.md.
export class SendMoneyPage extends BasePage {
  readonly title: Locator;
  readonly subtitle: Locator;
  readonly form: Locator;
  readonly formLabels: Locator;
  readonly fromSelect: Locator;
  readonly fromSelectedValue: Locator;
  readonly fromOptions: Locator;
  readonly payeeSelect: Locator;
  readonly payeeSelectedValue: Locator;
  readonly payeeOptions: Locator;
  readonly payeeSummary: Locator;
  readonly addPayeeButton: Locator;
  readonly currencyPrefix: Locator;
  readonly amountInput: Locator;
  readonly noteInput: Locator;
  readonly reviewButton: Locator;
  readonly cancelButton: Locator;
  readonly error: Locator;

  // Review dialog
  readonly reviewDialog: Locator;
  readonly reviewTitle: Locator;
  readonly reviewSummary: Locator;
  readonly reviewCancelButton: Locator;
  readonly confirmButton: Locator;

  // Confirmation page
  readonly successHeading: Locator;
  readonly successSubtitle: Locator;
  readonly referenceNumber: Locator;
  readonly confirmationSummary: Locator;
  readonly confirmedFrom: Locator;
  readonly confirmedTo: Locator;
  readonly confirmedAmount: Locator;
  readonly confirmedDate: Locator;
  readonly confirmedNote: Locator;

  // Add New Payee dialog
  readonly addPayeeDialog: Locator;
  readonly addPayeeTitle: Locator;
  readonly addPayeeFieldLabels: Locator;
  readonly addPayeeNameInput: Locator;
  readonly addPayeeBankInput: Locator;
  readonly addPayeeRoutingInput: Locator;
  readonly addPayeeAccountInput: Locator;
  readonly addPayeeCancelButton: Locator;
  readonly addPayeeSaveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('send-money-page-title');
    this.subtitle = this.title.locator('xpath=following-sibling::p');
    this.form = page.getByTestId('send-money-form');
    this.formLabels = this.form.locator('label');
    this.fromSelect = page.getByTestId('send-from-account-select');
    // The trigger's text also holds its arrow icon, so the value is read from its value element.
    this.fromSelectedValue = this.fromSelect.locator('[data-slot="select-value"]');
    this.fromOptions = page.getByTestId('send-from-option');
    this.payeeSelect = page.getByTestId('payee-select');
    this.payeeSelectedValue = this.payeeSelect.locator('[data-slot="select-value"]');
    this.payeeOptions = page.getByTestId('payee-select-option');
    this.payeeSummary = page.getByTestId('payee-selected-summary');
    this.addPayeeButton = page.getByTestId('add-payee-btn');
    this.currencyPrefix = this.form.getByText('$', { exact: true });
    this.amountInput = page.getByTestId('send-amount-input');
    this.noteInput = page.getByTestId('send-note-input');
    this.reviewButton = page.getByTestId('review-send-btn');
    this.cancelButton = page.getByTestId('cancel-send-btn');
    this.error = page.getByTestId('send-money-error');

    this.reviewDialog = page.getByTestId('send-money-confirm-dialog');
    this.reviewTitle = this.reviewDialog.getByRole('heading');
    this.reviewSummary = page.getByTestId('send-confirm-summary');
    this.reviewCancelButton = page.getByTestId('cancel-confirm-send-btn');
    this.confirmButton = page.getByTestId('confirm-send-btn');

    this.successHeading = page.getByTestId('send-success-heading');
    this.successSubtitle = this.successHeading.locator('xpath=following-sibling::p[1]');
    this.referenceNumber = page.getByTestId('send-ref-id');
    this.confirmationSummary = page.getByTestId('send-confirmation-summary');
    this.confirmedFrom = page.getByTestId('confirm-from-account');
    this.confirmedTo = page.getByTestId('confirm-to-payee');
    this.confirmedAmount = page.getByTestId('confirm-amount');
    this.confirmedDate = page.getByTestId('confirm-date');
    this.confirmedNote = page.getByTestId('confirm-note');

    this.addPayeeDialog = page.getByTestId('add-payee-dialog');
    this.addPayeeTitle = page.getByTestId('add-payee-dialog-title');
    // The routing number caption is a span, not a label, so the field captions are read in form order.
    this.addPayeeFieldLabels = page.getByTestId('add-payee-form').locator(':scope > div > :first-child');
    this.addPayeeNameInput = page.getByTestId('add-payee-name-input');
    this.addPayeeBankInput = page.getByTestId('add-payee-bank-input');
    this.addPayeeRoutingInput = page.getByTestId('add-payee-routing-input');
    this.addPayeeAccountInput = page.getByTestId('add-payee-account-input');
    this.addPayeeCancelButton = page.getByTestId('cancel-add-payee-btn');
    this.addPayeeSaveButton = page.getByTestId('save-add-payee-btn');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.sendMoney);
    await expect(this.reviewButton).toBeVisible();
  }

  async openFromOptions(): Promise<void> {
    await this.fromSelect.click();
    await expect(this.fromOptions.first()).toBeVisible();
  }

  async openPayeeOptions(): Promise<void> {
    await this.payeeSelect.click();
    await expect(this.payeeOptions.first()).toBeVisible();
  }

  async selectFromAccount(name: string): Promise<void> {
    await this.openFromOptions();
    await this.fromOptions.filter({ hasText: name }).click();
  }

  async selectPayee(name: string): Promise<void> {
    await this.openPayeeOptions();
    await this.payeeOptions.filter({ hasText: name }).click();
  }

  // Fills only the fields given, in form order.
  async fillForm(details: SendDetails): Promise<void> {
    if (details.from) await this.selectFromAccount(details.from);
    if (details.payee) await this.selectPayee(details.payee);
    if (details.amount !== undefined) await this.amountInput.fill(details.amount);
    if (details.note !== undefined) await this.noteInput.fill(details.note);
  }

  async review(): Promise<void> {
    await this.reviewButton.click();
  }

  async fillAndReview(details: SendDetails): Promise<void> {
    await this.fillForm(details);
    await this.review();
    await expect(this.reviewDialog).toBeVisible();
  }

  async confirm(): Promise<void> {
    await this.confirmButton.click();
  }

  // Fills the form, reviews and confirms.
  async send(details: SendDetails): Promise<void> {
    await this.fillAndReview(details);
    await this.confirm();
  }

  // A review dialog row (label and value), found by its label.
  reviewRow(label: string): Locator {
    return this.reviewSummary
      .locator(':scope > div')
      .filter({ has: this.page.getByText(label, { exact: true }) });
  }

  // The value cell of a review dialog row.
  reviewValue(label: string): Locator {
    return this.reviewRow(label).locator(':scope > span').last();
  }

  // Elements a note's markup would create if it were rendered as HTML.
  markupElementsIn(container: Locator): Locator {
    return container.locator('b, img');
  }

  // True when the element's content is wider than the element itself.
  hasHorizontalOverflow(container: Locator): Promise<boolean> {
    return container.evaluate((element) => element.scrollWidth > element.clientWidth);
  }
}
