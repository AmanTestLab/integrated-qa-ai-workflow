import { test, expect } from '../../../fixtures';
import { EMPTY_STORAGE_STATE } from '../../../auth/roles';
import {
  BILL_PAYMENT,
  DASHBOARD_CARDS,
  DASHBOARD_INPUTS,
  DASHBOARD_TEXT,
  DASHBOARD_VALUES,
  INTERNAL_TRANSFER,
  QUICK_ACTIONS,
  QUICK_ACTIONS_HEADING,
  URL_PATTERNS,
  USERS,
  quickAction,
} from '../../../testData';
import { formatBalance } from '../../../utils/money';
import type { DashboardPage } from '../../../pages/DashboardPage';

// Jira SB-5: Dashboard Overview and Quick Actions.
// Scenarios: doc/jira-sb-5-test-scenarios.md. Strategy: doc/jira-sb-5-test-strategy.md.

type CardValues = { netWorth: string; netChange: string; income: string; expenses: string };

async function expectCardValues(dashboardPage: DashboardPage, accountCount: number, values: CardValues): Promise<void> {
  await expect(dashboardPage.statCardLines(DASHBOARD_CARDS.netWorth)).toHaveText([
    DASHBOARD_CARDS.netWorth,
    values.netWorth,
    DASHBOARD_CARDS.accountsCaption(accountCount),
  ]);
  await expect(dashboardPage.statCardLines(DASHBOARD_CARDS.netChange)).toHaveText([
    DASHBOARD_CARDS.netChange,
    values.netChange,
    DASHBOARD_CARDS.monthCaption,
  ]);
  await expect(dashboardPage.statCardLines(DASHBOARD_CARDS.income)).toHaveText([
    DASHBOARD_CARDS.income,
    values.income,
    DASHBOARD_CARDS.monthCaption,
  ]);
  await expect(dashboardPage.statCardLines(DASHBOARD_CARDS.expenses)).toHaveText([
    DASHBOARD_CARDS.expenses,
    values.expenses,
    DASHBOARD_CARDS.monthCaption,
  ]);
}

test.describe('SB-5 Dashboard overview, standard user', () => {
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.goto();
  });

  test(
    "SB-5-DASH-001 [POS] Dashboard shows a welcome message with the signed-in user's first name",
    { tag: ['@smoke', '@dashboard', '@SB-5'] },
    async ({ dashboardPage }) => {
      await expect(dashboardPage.welcomeMessage).toHaveText(DASHBOARD_TEXT.welcome(USERS.standard.displayName));
      await expect(dashboardPage.exactText(DASHBOARD_TEXT.subtitle)).toBeVisible();
    },
  );

  test(
    'SB-5-DASH-002 [POS] Dashboard shows the four financial summary cards',
    { tag: ['@smoke', '@dashboard', '@SB-5'] },
    async ({ dashboardPage }) => {
      await expect(dashboardPage.statCards).toHaveCount(4);
      await expect(dashboardPage.statCards.nth(0)).toContainText(DASHBOARD_CARDS.netWorth);
      await expect(dashboardPage.statCards.nth(1)).toContainText(DASHBOARD_CARDS.netChange);
      await expect(dashboardPage.statCards.nth(2)).toContainText(DASHBOARD_CARDS.income);
      await expect(dashboardPage.statCards.nth(3)).toContainText(DASHBOARD_CARDS.expenses);
      for (const label of [DASHBOARD_CARDS.netChange, DASHBOARD_CARDS.income, DASHBOARD_CARDS.expenses]) {
        await expect(dashboardPage.statCardLines(label).last()).toHaveText(DASHBOARD_CARDS.monthCaption);
      }
    },
  );

  test(
    "SB-5-DASH-003 [POS] Total Net Worth equals the combined balance of the user's accounts",
    { tag: ['@smoke', '@dashboard', '@SB-5'] },
    async ({ dashboardPage, appState }) => {
      const combined = await appState.combinedBalance(USERS.standard.username);
      const accounts = await appState.accounts(USERS.standard.username);

      await expect(dashboardPage.netWorthLabel).toHaveText(DASHBOARD_CARDS.netWorth);
      await expect(dashboardPage.netWorthValue).toHaveText(formatBalance(combined));
      await expect(dashboardPage.netWorthValue).toHaveText(DASHBOARD_VALUES.standardSeed.netWorth);
      await expect(dashboardPage.statCardLines(DASHBOARD_CARDS.netWorth).last()).toHaveText(
        DASHBOARD_CARDS.accountsCaption(accounts.length),
      );
    },
  );

  test(
    'SB-5-DASH-004 [EDGE] Monthly cards show zero when the user has no transactions this month',
    { tag: ['@feature', '@dashboard', '@SB-5'] },
    async ({ dashboardPage, appState }) => {
      // Precondition: the seed transactions (April to June 2026) are not in the current month.
      expect(await appState.transactionsThisMonthCount(USERS.standard.username)).toBe(0);

      await expectCardValues(dashboardPage, DASHBOARD_VALUES.standardSeed.accountCount, DASHBOARD_VALUES.standardSeed);
    },
  );

  test(
    'SB-5-DASH-005 [POS] Paying a bill this month is counted in Expenses and Net Change',
    { tag: ['@sanity', '@dashboard', '@mutating', '@SB-5'] },
    async ({ page, dashboardPage, billPayPage, appState }) => {
      expect(await appState.transactionsThisMonthCount(USERS.standard.username)).toBe(0);

      await billPayPage.goto();
      await billPayPage.payToday(BILL_PAYMENT.fromAccount, BILL_PAYMENT.biller, BILL_PAYMENT.amount);
      await expect(page).toHaveURL(URL_PATTERNS.billPayConfirmation);
      await dashboardPage.shell.openFromSidebar('dashboard');

      await expect(page).toHaveURL(URL_PATTERNS.dashboard);
      await expectCardValues(dashboardPage, DASHBOARD_VALUES.standardSeed.accountCount, BILL_PAYMENT.after);
    },
  );

  test(
    "SB-5-DASH-006 [POS] Transfer between the user's own accounts leaves Total Net Worth unchanged",
    { tag: ['@sanity', '@dashboard', '@mutating', '@SB-5'] },
    async ({ page, dashboardPage, transferPage, appState }) => {
      expect(await appState.transactionsThisMonthCount(USERS.standard.username)).toBe(0);

      await transferPage.goto();
      await transferPage.transferToday(
        INTERNAL_TRANSFER.fromAccount,
        INTERNAL_TRANSFER.toAccount,
        INTERNAL_TRANSFER.amount,
      );
      await expect(page).toHaveURL(URL_PATTERNS.transferConfirmation);
      await dashboardPage.shell.openFromSidebar('dashboard');

      await expect(page).toHaveURL(URL_PATTERNS.dashboard);
      await expectCardValues(dashboardPage, DASHBOARD_VALUES.standardSeed.accountCount, INTERNAL_TRANSFER.after);
    },
  );

  test(
    'SB-5-DASH-010 [SEC] Markup in the profile first name is rendered as text in the welcome message',
    { tag: ['@feature', '@dashboard', '@security', '@mutating', '@SB-5'] },
    async ({ dashboardPage, appState }) => {
      await appState.setFirstName(USERS.standard.username, DASHBOARD_INPUTS.markupFirstName);
      await dashboardPage.goto();

      await expect(dashboardPage.welcomeMessage).toHaveText(DASHBOARD_TEXT.welcome(DASHBOARD_INPUTS.markupFirstName));
      await expect(dashboardPage.welcomeBoldElements).toHaveCount(0);
    },
  );
});

test.describe('SB-5 Dashboard overview, overdraft user', () => {
  test.use({ storageState: EMPTY_STORAGE_STATE });

  test.beforeEach(async ({ page, loginPage, dashboardPage }) => {
    await loginPage.goto();
    await loginPage.signIn(USERS.overdraft.username, USERS.overdraft.password);
    await expect(page).toHaveURL(URL_PATTERNS.dashboard);
    await expect(dashboardPage.welcomeMessage).toBeVisible();
  });

  test(
    'SB-5-DASH-007 [EDGE] Total Net Worth nets a negative (overdrawn) balance',
    { tag: ['@sanity', '@dashboard', '@SB-5'] },
    async ({ dashboardPage, appState }) => {
      const accounts = await appState.accounts(USERS.overdraft.username);
      expect(accounts.some((account) => account.balance < 0)).toBe(true);
      const combined = await appState.combinedBalance(USERS.overdraft.username);

      await expect(dashboardPage.netWorthValue).toHaveText(formatBalance(combined));
      await expect(dashboardPage.netWorthValue).toHaveText(DASHBOARD_VALUES.overdraftSeed.netWorth);
      await expect(dashboardPage.statCardLines(DASHBOARD_CARDS.netWorth).last()).toHaveText(
        DASHBOARD_CARDS.accountsCaption(DASHBOARD_VALUES.overdraftSeed.accountCount),
      );
    },
  );

  test(
    "SB-5-DASH-009 [SEC] Dashboard shows only the signed-in user's name and balances",
    { tag: ['@sanity', '@dashboard', '@security', '@SB-5'] },
    async ({ dashboardPage }) => {
      await expect(dashboardPage.welcomeMessage).toHaveText(DASHBOARD_TEXT.welcome(USERS.overdraft.displayName));
      await expect(dashboardPage.netWorthValue).toHaveText(DASHBOARD_VALUES.overdraftSeed.netWorth);
      await expect(dashboardPage.sidebarUserInfo).toContainText(USERS.overdraft.username);
      await expect(dashboardPage.text(USERS.standard.displayName)).toHaveCount(0);
      await expect(dashboardPage.text(DASHBOARD_VALUES.standardSeed.netWorth)).toHaveCount(0);
    },
  );
});

test.describe('SB-5 Quick actions', () => {
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.goto();
  });

  test(
    'SB-5-QUICK-001 [POS] Dashboard shows the five quick actions',
    { tag: ['@smoke', '@dashboard', '@SB-5'] },
    async ({ dashboardPage }) => {
      await expect(dashboardPage.quickActionsHeading).toHaveText(QUICK_ACTIONS_HEADING);
      await expect(dashboardPage.quickActions).toHaveCount(QUICK_ACTIONS.length);
      for (const [index, action] of QUICK_ACTIONS.entries()) {
        await expect(dashboardPage.quickActions.nth(index)).toHaveAttribute('data-testid', `quick-action-${action.key}`);
        await expect(dashboardPage.quickAction(action.key)).toContainText(action.label);
      }
    },
  );

  const navigationScenarios = [
    { id: 'SB-5-QUICK-002', key: 'transfer', title: 'Transfer Money quick action opens the Transfer module' },
    { id: 'SB-5-QUICK-003', key: 'send-money', title: 'Send Money quick action opens the Send Money module' },
    { id: 'SB-5-QUICK-004', key: 'bill-pay', title: 'Pay a Bill quick action opens the Bill Pay module' },
    { id: 'SB-5-QUICK-005', key: 'apply-loan', title: 'Apply for Loan quick action opens the Apply Loan module' },
    { id: 'SB-5-QUICK-006', key: 'transactions', title: 'Transactions quick action opens the Transactions module' },
  ] as const;

  for (const scenario of navigationScenarios) {
    test(
      `${scenario.id} [POS] ${scenario.title}`,
      { tag: ['@sanity', '@dashboard', '@SB-5'] },
      async ({ page, dashboardPage }) => {
        const action = quickAction(scenario.key);

        await dashboardPage.openQuickAction(action.key);

        await expect(page).toHaveURL(action.url);
        await expect(dashboardPage.shell.pageHeading).toHaveText(action.heading);
      },
    );
  }

  test(
    'SB-5-QUICK-007 [EDGE] Browser back from a quick-action module returns to the dashboard',
    { tag: ['@feature', '@dashboard', '@SB-5'] },
    async ({ page, dashboardPage }) => {
      const action = quickAction('transfer');
      await dashboardPage.openQuickAction(action.key);
      await expect(page).toHaveURL(action.url);

      await page.goBack();

      await expect(page).toHaveURL(URL_PATTERNS.dashboard);
      await expect(dashboardPage.welcomeMessage).toHaveText(DASHBOARD_TEXT.welcome(USERS.standard.displayName));
    },
  );
});
