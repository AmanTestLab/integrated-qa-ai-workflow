import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { ROUTES } from '../testData';

// Notifications (/bank/notifications). Locators from doc/jira-sb-5-verification-2026-12-01-2357.md.
export class NotificationsPage extends BasePage {
  readonly unreadCountText: Locator;
  readonly items: Locator;

  constructor(page: Page) {
    super(page);
    this.unreadCountText = page.getByTestId('unread-count-text');
    this.items = page.getByTestId('notification-item');
  }

  async goto(): Promise<void> {
    await this.open(ROUTES.notifications);
    await expect(this.unreadCountText).toBeVisible();
  }

  // The per-item "Mark read" button; its accessible name carries the notification title.
  markReadButton(title: string): Locator {
    return this.page.getByRole('button', { name: `Mark "${title}" as read` });
  }

  async markRead(title: string): Promise<void> {
    await this.markReadButton(title).click();
  }
}
