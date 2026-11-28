import { test, expect } from '../../../fixtures';
import { MESSAGES, SEED } from '../../../testData';
import { formatMoney } from '../../../utils/money';

test.describe('Account maintenance', () => {
  test.beforeEach(async ({ accountsPage }) => {
    await accountsPage.open();
  });

  test('ADD-001 [POS] Add Account opens the "Add New Account" dialog with all fields', { tag: ['@smoke', '@accounts'] }, async ({ accountsPage, accountFormDialog }) => {
    await accountsPage.addAccountButton.click();
    await expect(accountFormDialog.dialog).toBeVisible();
    await expect(accountFormDialog.dialog).toContainText('Add New Account');
    await expect(accountFormDialog.name).toBeVisible();
    // The trigger renders a chevron glyph after the value, so check containment, not exact text.
    await expect(accountFormDialog.typeTrigger).toContainText('Select type');
    await expect(accountFormDialog.balance).toBeVisible();
    await expect(accountFormDialog.termsLabel).toBeVisible();
    await expect(accountFormDialog.cancel).toHaveText('Cancel');
    await expect(accountFormDialog.save).toHaveText('Add Account');
  });

  test('ADD-002 [NEG] Save with empty fields shows the name error', { tag: ['@smoke', '@accounts'] }, async ({ page, accountsPage, accountFormDialog }) => {
    await accountsPage.addAccountButton.click();
    await accountFormDialog.save.click();
    await expect(page.getByText(MESSAGES.addNameRequired)).toBeVisible();
    await expect(accountFormDialog.dialog).toBeVisible();
    // Only the name message is shown when all fields are empty (validation order: name first).
    await expect(page.getByText(MESSAGES.addTypeRequired)).toHaveCount(0);
    await expect(page.getByText(MESSAGES.addTermsRequired)).toHaveCount(0);
  });

  test('ADD-003 [NEG] Save with name only shows the type error', { tag: ['@smoke', '@accounts'] }, async ({ page, accountsPage, accountFormDialog }) => {
    await accountsPage.addAccountButton.click();
    await accountFormDialog.name.fill('QA Test Account');
    await accountFormDialog.save.click();
    await expect(page.getByText(MESSAGES.addTypeRequired)).toBeVisible();
    await expect(accountFormDialog.dialog).toBeVisible();
  });

  test('ADD-004 [NEG] Save with name and type but terms unchecked shows the terms error', { tag: ['@smoke', '@accounts'] }, async ({ page, accountsPage, accountFormDialog }) => {
    await accountsPage.addAccountButton.click();
    await accountFormDialog.name.fill('QA Test Account');
    await accountFormDialog.chooseType('Savings');
    // A blank balance is rejected first ("Please enter a valid starting balance."), so give a balance
    // that passes that check. -5 is the observed value that reaches the terms check.
    await accountFormDialog.balance.fill('-5');
    await accountFormDialog.save.click();
    await expect(page.getByText(MESSAGES.addTermsRequired)).toBeVisible();
    await expect(accountFormDialog.dialog).toBeVisible();
  });

  test('EDIT-001 [POS] Edit dialog is prefilled from the row', { tag: ['@smoke', '@accounts'] }, async ({ accountsPage, accountFormDialog }) => {
    const everyday = SEED.accounts[0];
    await accountsPage.editButton(everyday.name).click();
    await expect(accountFormDialog.name).toHaveValue(everyday.name);
    await expect(accountFormDialog.typeTrigger).toContainText(everyday.type);
    await expect(accountFormDialog.balance).toHaveValue(String(everyday.balance));
    await expect(accountFormDialog.cancel).toHaveText('Cancel');
    await expect(accountFormDialog.save).toHaveText('Save Changes');
  });

  // Mutates the balance. Each test starts from a fresh seeded session, so this does not leak.
  test('EDIT-002 [POS] Saving balance -1 updates the row', { tag: ['@sanity', '@accounts', '@mutating'] }, async ({ page, accountsPage, accountFormDialog }) => {
    await accountsPage.editButton('Everyday Checking').click();
    await accountFormDialog.balance.fill('-1');
    await accountFormDialog.save.click();
    await expect(accountFormDialog.dialog).toBeHidden();
    const row = accountsPage.rowFor('Everyday Checking');
    await expect(row).toContainText(formatMoney(-1));
    await expect(row).toContainText('Overdrawn');
    await expect(page).toHaveURL(/\/accounts$/);
  });

  test('DEL-001 [POS] Delete opens confirmation naming the account', { tag: ['@smoke', '@accounts'] }, async ({ accountsPage, deleteAccountDialog }) => {
    await accountsPage.deleteButton('Everyday Checking').click();
    await expect(deleteAccountDialog.dialog).toBeVisible();
    await expect(deleteAccountDialog.dialog).toContainText(deleteAccountDialog.confirmationText('Everyday Checking'));
    await expect(deleteAccountDialog.cancel).toBeVisible();
    await expect(deleteAccountDialog.confirm).toHaveText('Delete Account');
  });
});
