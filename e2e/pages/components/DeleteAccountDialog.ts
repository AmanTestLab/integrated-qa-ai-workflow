import type { Locator, Page } from '@playwright/test';

// Confirmation shown before an account is deleted.
export class DeleteAccountDialog {
  readonly dialog: Locator;
  readonly confirm: Locator;
  readonly cancel: Locator;

  constructor(page: Page) {
    this.dialog = page.getByRole('dialog');
    this.confirm = page.getByTestId('confirm-delete-account-btn');
    this.cancel = page.getByTestId('cancel-delete-account-btn');
  }

  confirmationText(accountName: string): string {
    return `Are you sure you want to delete ${accountName}? This will also remove its transaction history. This action cannot be undone.`;
  }
}
