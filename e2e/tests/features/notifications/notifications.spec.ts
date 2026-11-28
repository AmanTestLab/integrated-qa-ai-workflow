import { test, expect } from '../../../fixtures';
import { MESSAGES, SEED } from '../../../testData';
import { USERS } from '../../../testData/users';

test.describe('Notifications', () => {
  test.beforeEach(async ({ notificationsPage }) => {
    await notificationsPage.open();
  });

  test('NOTIF-001 [POS] The unread badge matches the notification list', { tag: ['@sanity', '@notifications'] }, async ({ appShell, notificationsPage }) => {
    expect(await notificationsPage.unreadCount()).toBe(SEED.unreadNotifications);
    await expect(notificationsPage.markRead).toHaveCount(SEED.unreadNotifications);
    await expect(appShell.notificationsLink).toHaveAccessibleName(new RegExp(`${SEED.unreadNotifications} unread`));
  });

  test('NOTIF-002 [POS] Mark read on one notification lowers the unread count by one', { tag: ['@feature', '@notifications', '@mutating'] }, async ({ notificationsPage }) => {
    await notificationsPage.markRead.first().click();
    await expect.poll(() => notificationsPage.unreadCount()).toBe(SEED.unreadNotifications - 1);
  });

  test('NOTIF-003 [POS] Mark all read clears the unread count', { tag: ['@feature', '@notifications', '@mutating'] }, async ({ notificationsPage }) => {
    await notificationsPage.markAllRead.click();
    await expect.poll(() => notificationsPage.unreadCount()).toBe(0);
    await expect(notificationsPage.markRead).toHaveCount(0);
  });

  test('NOTIF-005 [EDGE] The low-balance alert agrees with the Everyday Checking balance', { tag: ['@feature', '@notifications', '@defect-check'] }, async ({ page, bankState }) => {
    test.fail(true, 'Defect candidate NOTIF-005: alert says the balance is below $500 while the account holds $4,250.00');
    const balances = await bankState.balances(USERS.standard.username);
    const alertShown = (await page.locator('body').innerText()).includes(MESSAGES.lowBalanceAlert);
    expect(alertShown && balances['Everyday Checking'] >= 500).toBe(false);
  });
});
