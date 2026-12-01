import { test, expect } from '../../../fixtures';
import { NOTIFICATION_TEXT, SIDEBAR_CHECK_ROUTE, SIDEBAR_OPTIONS, URL_PATTERNS, USERS } from '../../../testData';
import type { AppShell } from '../../../pages/components/AppShell';

// Jira SB-5: sidebar navigation (AC6) and the unread notification count (AC7).
// Scenarios: doc/jira-sb-5-test-scenarios.md. Strategy: doc/jira-sb-5-test-strategy.md.

const MAIN_LABELS = SIDEBAR_OPTIONS.main.map((option) => option.label);
// The Notifications link text also carries the unread badge, so it is matched by its start.
const ACCOUNT_LABELS = SIDEBAR_OPTIONS.account.map((option) =>
  option.slug === 'notifications' ? new RegExp(`^${option.label}`) : option.label,
);

async function expectSidebarOptions(shell: AppShell): Promise<void> {
  await expect(shell.sidebarMainLinks).toHaveText(MAIN_LABELS);
  await expect(shell.sidebarAccountLinks).toHaveText(ACCOUNT_LABELS);
}

async function expectUnreadCount(shell: AppShell, count: number): Promise<void> {
  await expect(shell.topbarNotificationBadge).toHaveText(String(count));
  await expect(shell.topbarNotificationsLink).toHaveAccessibleName(NOTIFICATION_TEXT.topbarLinkName(count));
  await expect(shell.sidebarNotificationBadge).toHaveText(String(count));
  await expect(shell.sidebarNotificationBadge).toHaveAccessibleName(NOTIFICATION_TEXT.sidebarBadgeName(count));
}

test.describe('SB-5 Sidebar navigation', () => {
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.goto();
  });

  test(
    'SB-5-NAV-001 [POS] Sidebar shows the ten navigation options',
    { tag: ['@smoke', '@navigation', '@SB-5'] },
    async ({ dashboardPage }) => {
      await expect(dashboardPage.shell.sidebar).toBeVisible();
      await expectSidebarOptions(dashboardPage.shell);
    },
  );

  test(
    'SB-5-NAV-002 [POS] Each sidebar option opens its page',
    { tag: ['@sanity', '@navigation', '@SB-5'] },
    async ({ page, dashboardPage }) => {
      const options = [...SIDEBAR_OPTIONS.main.slice(1), ...SIDEBAR_OPTIONS.account, SIDEBAR_OPTIONS.main[0]];
      for (const option of options) {
        await test.step(option.label, async () => {
          await dashboardPage.shell.openFromSidebar(option.slug);

          await expect(page).toHaveURL(option.url);
          await expect(dashboardPage.shell.pageHeading).toHaveText(option.heading);
        });
      }
    },
  );

  test(
    'SB-5-NAV-003 [EDGE] Sidebar keeps the same options on other pages',
    { tag: ['@feature', '@navigation', '@SB-5'] },
    async ({ page, dashboardPage }) => {
      await dashboardPage.open(SIDEBAR_CHECK_ROUTE);
      await expect(page).toHaveURL(URL_PATTERNS.accounts);

      await expectSidebarOptions(dashboardPage.shell);
    },
  );
});

test.describe('SB-5 Notifications count', () => {
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.goto();
  });

  test(
    'SB-5-NOTIF-001 [POS] Unread notification count is shown when unread notifications exist',
    { tag: ['@smoke', '@notifications', '@SB-5'] },
    async ({ dashboardPage, appState }) => {
      const unread = await appState.unreadNotificationCount(USERS.standard.username);
      // Precondition: the seed has read and unread notifications, so a badge counting all of them would differ.
      expect(unread).toBe(NOTIFICATION_TEXT.seedUnread);
      expect(await appState.notificationCount(USERS.standard.username)).toBe(NOTIFICATION_TEXT.seedTotal);

      await expectUnreadCount(dashboardPage.shell, unread);
    },
  );

  test(
    'SB-5-NOTIF-002 [EDGE] No count is shown when all notifications are read',
    { tag: ['@sanity', '@notifications', '@mutating', '@SB-5'] },
    async ({ dashboardPage, appState }) => {
      await appState.markAllNotificationsRead(USERS.standard.username);
      await dashboardPage.goto();

      await expect(dashboardPage.shell.topbarNotificationBadge).toHaveCount(0);
      await expect(dashboardPage.shell.sidebarNotificationBadge).toHaveCount(0);
      await expect(dashboardPage.shell.topbarNotificationsLink).toHaveAccessibleName(NOTIFICATION_TEXT.topbarLinkName(0));
      await expect(dashboardPage.shell.sidebarLink('notifications')).toHaveText('Notifications');
    },
  );

  test(
    'SB-5-NOTIF-003 [POS] Reading a notification lowers the count',
    { tag: ['@sanity', '@notifications', '@mutating', '@SB-5'] },
    async ({ dashboardPage, notificationsPage }) => {
      await dashboardPage.shell.openFromSidebar('notifications');
      await expect(notificationsPage.unreadCountText).toHaveText(
        NOTIFICATION_TEXT.pageUnreadText(NOTIFICATION_TEXT.seedUnread),
      );

      await notificationsPage.markRead(NOTIFICATION_TEXT.firstUnreadTitle);

      await expect(notificationsPage.unreadCountText).toHaveText(NOTIFICATION_TEXT.pageUnreadText(1));
      await expectUnreadCount(dashboardPage.shell, 1);
    },
  );

  test(
    'SB-5-NOTIF-004 [EDGE] Count with many unread notifications',
    { tag: ['@feature', '@notifications', '@mutating', '@SB-5'] },
    async ({ dashboardPage, appState }) => {
      await appState.setUnreadNotificationCount(USERS.standard.username, NOTIFICATION_TEXT.manyUnread);
      await dashboardPage.goto();

      await expectUnreadCount(dashboardPage.shell, NOTIFICATION_TEXT.manyUnread);
    },
  );
});
