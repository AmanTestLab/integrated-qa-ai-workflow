import { type Locator, type Page } from '@playwright/test';

// The signed-in app shell shared by every bank page: top bar, sidebar and the page heading.
// Locators from doc/jira-sb-5-app-mapping.md (AC6, AC7).
export class AppShell {
  readonly topbarNotificationsLink: Locator;
  readonly topbarNotificationBadge: Locator;
  readonly sidebar: Locator;
  readonly sidebarMainLinks: Locator;
  readonly sidebarAccountLinks: Locator;
  readonly sidebarNotificationBadge: Locator;
  readonly pageHeading: Locator;

  constructor(private readonly page: Page) {
    this.topbarNotificationsLink = page.getByTestId('nav-notifications-link');
    this.topbarNotificationBadge = page.getByTestId('topbar-notification-badge');
    this.sidebar = page.getByTestId('bank-sidebar');
    this.sidebarMainLinks = page.getByTestId('sidebar-main-nav').getByRole('link');
    this.sidebarAccountLinks = page.getByTestId('sidebar-account-nav').getByRole('link');
    this.sidebarNotificationBadge = page.getByTestId('sidebar-notification-badge');
    this.pageHeading = page.getByRole('heading', { level: 1 });
  }

  sidebarLink(slug: string): Locator {
    return this.page.getByTestId(`sidebar-link-${slug}`);
  }

  async openFromSidebar(slug: string): Promise<void> {
    await this.sidebarLink(slug).click();
  }
}
