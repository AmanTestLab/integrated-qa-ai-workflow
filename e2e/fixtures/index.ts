import { test as framework, expect } from './framework';
import { LoginPage } from '../pages/LoginPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { DashboardPage } from '../pages/DashboardPage';
import { BankStateApi } from '../api/BankStateApi';

// Project fixtures. `loginPage` is required by the framework's auth setup. Add one fixture per
// page object or API client. Specs import `test` and `expect` from here, never from @playwright/test.
type ProjectFixtures = {
  loginPage: LoginPage;
  forgotPasswordPage: ForgotPasswordPage;
  dashboardPage: DashboardPage;
  appState: BankStateApi;
};

export const test = framework.extend<ProjectFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  forgotPasswordPage: async ({ page }, use) => {
    await use(new ForgotPasswordPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  appState: async ({ page }, use) => {
    await use(new BankStateApi(page));
  },
});

export { expect };
