import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { AppShell } from './components/AppShell';
import { ROUTES } from '../testData';

// Dashboard (/bank/dashboard), the landing page after sign-in.
// Locators from doc/jira-sb-5-app-mapping.md.
export class DashboardPage extends BasePage {
  readonly shell: AppShell;
  readonly welcomeMessage: Locator;
  readonly welcomeBoldElements: Locator;
  readonly sidebarUserInfo: Locator;
  readonly statCards: Locator;
  readonly netWorthLabel: Locator;
  readonly netWorthValue: Locator;
  readonly quickActionsSection: Locator;
  readonly quickActionsHeading: Locator;
  readonly quickActions: Locator;
  readonly recentTransactionDescriptions: Locator;

  constructor(page: Page) {
    super(page);
    this.shell = new AppShell(page);
    this.welcomeMessage = page.getByTestId('dashboard-welcome-message');
    // Probe for SB-5-DASH-010: <b> elements rendered inside the welcome heading.
    this.welcomeBoldElements = this.welcomeMessage.locator('b');
    this.sidebarUserInfo = page.getByTestId('sidebar-user-info');
    this.statCards = page.getByTestId('dashboard-stat-cards').getByTestId('stat-card');
    this.netWorthLabel = page.getByTestId('stat-card-net-worth-label');
    this.netWorthValue = page.getByTestId('stat-card-net-worth-value');
    this.quickActionsSection = page.getByTestId('quick-actions-section');
    this.quickActionsHeading = this.quickActionsSection.getByRole('heading', { level: 2 });
    this.quickActions = this.quickActionsSection.getByTestId(/^quick-action-/);
    this.recentTransactionDescriptions = page.getByTestId('recent-txn-description');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.dashboard);
    await expect(this.welcomeMessage).toBeVisible();
  }

  // One summary card, found by its label. Only the net worth card has its own test IDs.
  statCard(label: string): Locator {
    return this.statCards.filter({ has: this.page.getByText(label, { exact: true }) });
  }

  // The card's text lines in order: label, value, caption.
  statCardLines(label: string): Locator {
    return this.statCard(label).locator('p');
  }

  quickAction(key: string): Locator {
    return this.page.getByTestId(`quick-action-${key}`);
  }

  async openQuickAction(key: string): Promise<void> {
    await this.quickAction(key).click();
  }
}
