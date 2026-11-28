import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

export class LoginPage extends BasePage {
  readonly username: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly forgotPasswordLink: Locator;
  readonly showPasswordToggle: Locator;
  readonly errorBanner: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.getByTestId('login-username-input');
    this.password = page.getByTestId('login-password-input');
    this.submit = page.getByTestId('login-submit-btn');
    this.forgotPasswordLink = page.getByTestId('forgot-password-link');
    this.showPasswordToggle = page.getByRole('button', { name: /^(Show|Hide) password$/ });
    this.errorBanner = page.getByTestId('login-error-banner');
    this.errorMessage = page.getByTestId('login-error-message');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.login);
    await expect(this.submit).toBeVisible();
  }

  async signIn(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}
