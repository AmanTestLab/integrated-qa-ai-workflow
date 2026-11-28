import { test, expect } from '../../../fixtures';
import { EMPTY_STORAGE_STATE } from '../../../auth/roles';
import { ACCOUNT_IDS, MESSAGES, ROUTES, SEED, XSS_PAYLOAD } from '../../../testData';
import { USERS } from '../../../testData/users';
import { formatMoney } from '../../../utils/money';
import { payloadExecuted } from '../../../utils/security';

test.describe('Security', () => {
  test.describe('signed out', () => {
    test.use({ storageState: EMPTY_STORAGE_STATE });

    test('SEC-001 [SEC] A failed sign-in does not reveal whether the username exists', { tag: ['@sanity', '@security', '@login'] }, async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.signIn(USERS.wrongPassword.username, USERS.wrongPassword.password);
      await expect(page.getByText(MESSAGES.incorrectCredentials)).toBeVisible();
      await expect(page.locator('body')).not.toContainText(/not found|does not exist|no such user|no account/i);
    });

    test('SEC-004 [SEC] A script payload in the username is not executed and not echoed as markup', { tag: ['@sanity', '@security', '@login'] }, async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.signIn(XSS_PAYLOAD, 'x');
      await expect(page.getByText(MESSAGES.incorrectCredentials)).toBeVisible();
      expect(await payloadExecuted(page)).toBe(false);
      await expect(loginPage.username).toHaveValue(XSS_PAYLOAD);
    });

    test('SEC-012 [SEC] Test credentials are not shown on the public sign-in page', { tag: ['@sanity', '@security', '@login', '@defect-check'] }, async ({ page, loginPage }) => {
      test.fail(true, 'Defect candidate SEC-012: the login page lists working passwords in plain text');
      await loginPage.goto();
      await expect(page.locator('body')).not.toContainText(USERS.standard.password);
    });

    test('SEC-002 [SEC] Logged-out visit to /bank/accounts/acc-checking-1 redirects to login', { tag: ['@smoke', '@security', '@accounts'] }, async ({ page, accountDetailPage }) => {
      await accountDetailPage.openAccount(ACCOUNT_IDS.checking);
      await expect(page).toHaveURL(/\/login$/);
      await expect(page.locator('body')).not.toContainText('Everyday Checking');
      await expect(page.locator('body')).not.toContainText(formatMoney(SEED.accounts[0].balance));
    });
  });

  // Extra check, found while inspecting the app's storage. Not one of the 47 selected UI scenarios.
  test('SEC-010 [SEC] Passwords are not kept in client storage', { tag: ['@sanity', '@security', '@defect-check'] }, async ({ page }) => {
    test.fail(true, 'Defect candidate SEC-010: the bank store keeps user passwords in localStorage');
    const raw = await page.evaluate(() => localStorage.getItem('bank-app-v4'));
    expect(raw ?? '').not.toContain(USERS.standard.password);
  });

  test('SEC-019 [SEC] A script payload in the first name is rendered as text, not executed', { tag: ['@feature', '@security', '@profile', '@mutating'] }, async ({ page, profilePage }) => {
    await profilePage.open();
    await profilePage.edit.click();
    await profilePage.firstName.fill(XSS_PAYLOAD);
    await profilePage.saveChanges.click();
    expect(await payloadExecuted(page)).toBe(false);
  });

  test('SEC-006 [SEC] A script payload in the transfer memo is stored and shown as text, not executed', { tag: ['@feature', '@security', '@transfer', '@mutating'] }, async ({ page, transferPage }) => {
    await transferPage.open();
    await transferPage.chooseFrom(SEED.accounts[0].name);
    await transferPage.chooseTo(SEED.accounts[1].name);
    await transferPage.amount.fill(SEED.transferAmount.toFixed(2));
    await transferPage.memo.fill(XSS_PAYLOAD);
    await transferPage.review.click();
    await transferPage.confirm.click();
    await expect(page).toHaveURL(new RegExp(`/${ROUTES.transfer}/confirmation$`));
    await expect(page.getByText('<img src=x', { exact: false })).toBeVisible();
    expect(await payloadExecuted(page)).toBe(false);
  });

  // Uses the Add Account form (observed path). The balance is not asserted here: whether negative
  // starting balances are accepted is an open decision (ADD-007).
  test('SEC-007 [SEC] Account name containing markup is stored and rendered as literal text', { tag: ['@sanity', '@security', '@accounts', '@mutating'] }, async ({ page, accountsPage, accountFormDialog }) => {
    await accountsPage.open();
    await accountsPage.addAccountButton.click();
    await accountFormDialog.name.fill('<b>QA</b>');
    await accountFormDialog.chooseType('Savings');
    await accountFormDialog.termsLabel.click();
    await accountFormDialog.balance.fill('-5');
    await accountFormDialog.save.click();
    await expect(accountsPage.rowFor('<b>QA</b>')).toBeVisible();
    await expect(accountsPage.rowFor('<b>QA</b>')).toContainText('<b>QA</b>');
    await expect(page.locator('b', { hasText: 'QA' })).toHaveCount(0);
  });
});
