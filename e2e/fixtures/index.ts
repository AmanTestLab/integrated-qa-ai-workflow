// Fixtures give each test ready-made page objects and API clients. Specs import `test` from here,
// never from @playwright/test, so every test gets the same wiring.
import { test as base } from '@playwright/test';
import { AppShell } from '../pages/components/AppShell';
import { LoginPage } from '../pages/LoginPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { DashboardPage } from '../pages/DashboardPage';
import { AccountsPage } from '../pages/AccountsPage';
import { TransferPage } from '../pages/TransferPage';
import { SendMoneyPage } from '../pages/SendMoneyPage';
import { BillPayPage } from '../pages/BillPayPage';
import { TransactionsPage } from '../pages/TransactionsPage';
import { LoanPage } from '../pages/LoanPage';
import { NotificationsPage } from '../pages/NotificationsPage';
import { ProfilePage } from '../pages/ProfilePage';
import { AccountDetailPage } from '../pages/AccountDetailPage';
import { AccountFormDialog } from '../pages/components/AccountFormDialog';
import { DeleteAccountDialog } from '../pages/components/DeleteAccountDialog';
import { BankStateApi } from '../api/BankStateApi';
import { SessionApi } from '../api/SessionApi';

type Fixtures = {
  appShell: AppShell;
  loginPage: LoginPage;
  forgotPasswordPage: ForgotPasswordPage;
  dashboardPage: DashboardPage;
  accountsPage: AccountsPage;
  accountDetailPage: AccountDetailPage;
  accountFormDialog: AccountFormDialog;
  deleteAccountDialog: DeleteAccountDialog;
  transferPage: TransferPage;
  sendMoneyPage: SendMoneyPage;
  billPayPage: BillPayPage;
  transactionsPage: TransactionsPage;
  loanPage: LoanPage;
  notificationsPage: NotificationsPage;
  profilePage: ProfilePage;
  bankState: BankStateApi;
  sessionApi: SessionApi;
};

export const test = base.extend<Fixtures>({
  appShell: async ({ page }, use) => use(new AppShell(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  forgotPasswordPage: async ({ page }, use) => use(new ForgotPasswordPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  accountsPage: async ({ page }, use) => use(new AccountsPage(page)),
  accountDetailPage: async ({ page }, use) => use(new AccountDetailPage(page)),
  accountFormDialog: async ({ page }, use) => use(new AccountFormDialog(page)),
  deleteAccountDialog: async ({ page }, use) => use(new DeleteAccountDialog(page)),
  transferPage: async ({ page }, use) => use(new TransferPage(page)),
  sendMoneyPage: async ({ page }, use) => use(new SendMoneyPage(page)),
  billPayPage: async ({ page }, use) => use(new BillPayPage(page)),
  transactionsPage: async ({ page }, use) => use(new TransactionsPage(page)),
  loanPage: async ({ page }, use) => use(new LoanPage(page)),
  notificationsPage: async ({ page }, use) => use(new NotificationsPage(page)),
  profilePage: async ({ page }, use) => use(new ProfilePage(page)),
  bankState: async ({ page }, use) => use(new BankStateApi(page)),
  sessionApi: async ({ request }, use) => use(new SessionApi(request)),
});

export { expect } from '@playwright/test';
