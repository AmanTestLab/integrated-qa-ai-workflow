import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

export class ProfilePage extends BasePage {
  readonly edit: Locator;
  readonly firstName: Locator;
  readonly saveChanges: Locator;
  readonly currentPassword: Locator;
  readonly newPassword: Locator;
  readonly confirmPassword: Locator;
  readonly changePassword: Locator;

  constructor(page: Page) {
    super(page);
    this.edit = page.getByTestId('edit-profile-btn');
    this.firstName = page.getByTestId('profile-first-name-input');
    this.saveChanges = page.getByRole('button', { name: 'Save Changes' });
    this.currentPassword = page.getByTestId('current-password-input');
    this.newPassword = page.getByTestId('new-password-input');
    this.confirmPassword = page.getByTestId('confirm-password-input');
    this.changePassword = page.getByTestId('save-password-btn');
  }

  async open(): Promise<void> {
    await super.open(ROUTES.profile);
  }
}
