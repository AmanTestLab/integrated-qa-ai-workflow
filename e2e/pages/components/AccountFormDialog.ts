import type { Locator, Page } from '@playwright/test';

// Add Account and Edit Account share one form. Both render as a dialog with these controls.
export class AccountFormDialog {
  readonly dialog: Locator;
  readonly name: Locator;
  readonly typeTrigger: Locator;
  readonly balance: Locator;
  readonly termsLabel: Locator;
  readonly save: Locator;
  readonly cancel: Locator;

  constructor(private readonly page: Page) {
    this.dialog = page.getByRole('dialog');
    this.name = page.getByTestId('account-form-name-input');
    this.typeTrigger = page.getByTestId('account-form-type-select');
    // The balance input has no test id; its name attribute is the stable handle.
    this.balance = page.locator('input[name="account_balance_field"]');
    // The terms checkbox input is hidden (aria-hidden), so the test clicks its label.
    this.termsLabel = page.locator('label', { hasText: 'I accept the terms and conditions' });
    this.save = page.getByTestId('save-account-form-btn');
    this.cancel = page.getByTestId('cancel-account-form-btn');
  }

  async chooseType(type: 'Checking' | 'Savings' | 'Credit'): Promise<void> {
    await this.typeTrigger.click();
    await this.page.getByRole('option', { name: type, exact: true }).first().click();
  }
}
