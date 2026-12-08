import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

// Send Money to an external payee (/bank/send-money) and its confirmation page.
// Locators from doc/jira-sb-9-app-mapping.md.
export class SendMoneyPage extends BasePage {
  readonly title: Locator;
  readonly fromSelect: Locator;
  readonly fromOptions: Locator;
  readonly payeeSelect: Locator;
  readonly payeeOptions: Locator;
  readonly amountInput: Locator;
  readonly noteInput: Locator;
  readonly reviewButton: Locator;
  readonly errorAlert: Locator;
  readonly reviewDialog: Locator;
  readonly reviewSummary: Locator;
  readonly confirmButton: Locator;
  readonly successHeading: Locator;
  readonly referenceNumber: Locator;
  readonly confirmationSummary: Locator;
  readonly confirmationFrom: Locator;
  readonly confirmationTo: Locator;
  readonly confirmationAmount: Locator;
  readonly confirmationDate: Locator;
  readonly confirmationNote: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('send-money-page-title');
    this.fromSelect = page.getByTestId('send-from-account-select');
    this.fromOptions = page.getByTestId('send-from-option');
    this.payeeSelect = page.getByTestId('payee-select');
    this.payeeOptions = page.getByTestId('payee-select-option');
    this.amountInput = page.getByTestId('send-amount-input');
    this.noteInput = page.getByTestId('send-note-input');
    this.reviewButton = page.getByTestId('review-send-btn');
    this.errorAlert = page.getByTestId('send-money-error');
    this.reviewDialog = page.getByTestId('send-money-confirm-dialog');
    this.reviewSummary = page.getByTestId('send-confirm-summary');
    this.confirmButton = page.getByTestId('confirm-send-btn');
    this.successHeading = page.getByTestId('send-success-heading');
    this.referenceNumber = page.getByTestId('send-ref-id');
    this.confirmationSummary = page.getByTestId('send-confirmation-summary');
    this.confirmationFrom = page.getByTestId('confirm-from-account');
    this.confirmationTo = page.getByTestId('confirm-to-payee');
    this.confirmationAmount = page.getByTestId('confirm-amount');
    this.confirmationDate = page.getByTestId('confirm-date');
    this.confirmationNote = page.getByTestId('confirm-note');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.sendMoney);
    await expect(this.reviewButton).toBeVisible();
  }

  async selectFromAccount(accountName: string): Promise<void> {
    await this.fromSelect.click();
    await this.fromOptions.filter({ hasText: accountName }).click();
  }

  async selectPayee(payeeName: string): Promise<void> {
    await this.payeeSelect.click();
    await this.payeeOptions.filter({ hasText: payeeName }).click();
  }

  // Fills the form and opens the review dialog. Leaves out a field whose value is not given.
  async fillAndReview(details: { account?: string; payee?: string; amount?: string; note?: string }): Promise<void> {
    if (details.account) await this.selectFromAccount(details.account);
    if (details.payee) await this.selectPayee(details.payee);
    if (details.amount) await this.amountInput.fill(details.amount);
    if (details.note) await this.noteInput.fill(details.note);
    await this.reviewButton.click();
  }

  // The value next to a label ("From", "To", "Amount", "Note") in the review dialog. The rows carry no test IDs.
  reviewValue(label: string): Locator {
    return this.reviewSummary
      .locator(':scope > div')
      .filter({ has: this.page.getByText(label, { exact: true }) })
      .locator('span')
      .last();
  }

  // Starts recording console errors and warnings. The returned list fills as the page logs them.
  recordConsoleProblems(): string[] {
    const problems: string[] = [];
    this.page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
    });
    return problems;
  }

  // Bold or image elements inside a summary, used to check that markup is not rendered.
  renderedMarkup(summary: Locator): Locator {
    return summary.locator('b, img');
  }
}
