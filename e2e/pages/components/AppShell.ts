import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export type SidebarItem =
  | 'dashboard' | 'accounts' | 'transfer' | 'send-money' | 'bill-pay'
  | 'transactions' | 'apply-loan' | 'notifications' | 'profile' | 'test-cases';

// Topbar and sidebar shared by every authenticated page.
export class AppShell extends BasePage {
  readonly logout: Locator;
  readonly notificationsLink: Locator;

  constructor(page: Page) {
    super(page);
    this.logout = page.getByTestId('topbar-logout-btn');
    this.notificationsLink = page.getByTestId('nav-notifications-link');
  }

  sidebarLink(item: SidebarItem): Locator {
    return this.page.getByTestId(`sidebar-link-${item}`);
  }

  quickAction(item: 'transfer' | 'send-money' | 'bill-pay' | 'apply-loan' | 'transactions'): Locator {
    return this.page.getByTestId(`quick-action-${item}`);
  }

  async signOut(): Promise<void> {
    await this.logout.click();
    await this.expectPath(/\/login$/);
  }
}
