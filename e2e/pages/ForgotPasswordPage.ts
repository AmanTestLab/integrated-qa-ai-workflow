import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base/BasePage';

export class ForgotPasswordPage extends BasePage {
  // The reset page title is plain text, not a heading element.
  readonly title: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByText('Reset your password', { exact: true });
  }
}
