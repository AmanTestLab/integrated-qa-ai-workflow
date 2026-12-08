import { test as framework, expect } from './framework';
import { LoginPage } from '../pages/LoginPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { DashboardPage } from '../pages/DashboardPage';
import { TransferPage } from '../pages/TransferPage';
import { BillPayPage } from '../pages/BillPayPage';
import { NotificationsPage } from '../pages/NotificationsPage';
import { SendMoneyPage } from '../pages/SendMoneyPage';
import { TransactionsPage } from '../pages/TransactionsPage';
import { BankStateApi } from '../api/BankStateApi';

// Project fixtures. `loginPage` is required by the framework's auth setup. Add one fixture per
// page object or API client. Specs import `test` and `expect` from here, never from @playwright/test.
type ProjectFixtures = {
  loginPage: LoginPage;
  forgotPasswordPage: ForgotPasswordPage;
  dashboardPage: DashboardPage;
  transferPage: TransferPage;
  billPayPage: BillPayPage;
  notificationsPage: NotificationsPage;
  sendMoneyPage: SendMoneyPage;
  transactionsPage: TransactionsPage;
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
  transferPage: async ({ page }, use) => {
    await use(new TransferPage(page));
  },
  billPayPage: async ({ page }, use) => {
    await use(new BillPayPage(page));
  },
  notificationsPage: async ({ page }, use) => {
    await use(new NotificationsPage(page));
  },
  sendMoneyPage: async ({ page }, use) => {
    await use(new SendMoneyPage(page));
  },
  transactionsPage: async ({ page }, use) => {
    await use(new TransactionsPage(page));
  },
  appState: async ({ page }, use) => {
    await use(new BankStateApi(page));
  },
});

export { expect };
