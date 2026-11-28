import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

export class NotificationsPage extends BasePage {
  readonly markRead: Locator;
  readonly markAllRead: Locator;

  constructor(page: Page) {
    super(page);
    this.markRead = page.getByTestId('mark-read-btn');
    this.markAllRead = page.getByTestId('mark-all-read-btn');
  }

  async open(): Promise<void> {
    await super.open(ROUTES.notifications);
  }

  // Parses "2 unread notifications" from the page heading area.
  async unreadCount(): Promise<number> {
    const match = (await this.bodyText()).match(/(\d+) unread notifications?/);
    return match ? Number(match[1]) : 0;
  }
}
