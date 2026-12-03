import { test, expect } from '../../../fixtures';
import {
  FULL_BALANCE_SEND,
  NO_PAYEE_SEND,
  PAYEE_OPTIONS,
  SAMPLE_SEND,
  SELECTED_NAMES,
  SELECTED_NAMES_DEFECT_REASON,
  SEND_FROM_OPTIONS,
  SEND_MONEY_MESSAGES,
  SEND_MONEY_SEED,
  SEND_MONEY_TEXT,
  URL_PATTERNS,
  USERS,
} from '../../../testData';

// Jira SB-9: Send Money.
// Scenarios: doc/jira-sb-9-test-scenarios.md. Strategy: doc/jira-sb-9-test-strategy.md.

test.describe('SB-9 Send Money, standard user', () => {
  test.beforeEach(async ({ sendMoneyPage }) => {
    await sendMoneyPage.goto();
  });

  test(
    'SB-9-SEND-001 [POS] Send Money page shows the form with every field and both actions',
    { tag: ['@smoke', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await expect(sendMoneyPage.title).toHaveText(SEND_MONEY_TEXT.title);
      await expect(sendMoneyPage.rootText(SEND_MONEY_TEXT.subtitle)).toBeVisible();

      await expect(sendMoneyPage.fromSelect).toHaveAccessibleName(SEND_MONEY_TEXT.fromAccountLabel);
      await expect(sendMoneyPage.fromValue).toHaveText(SEND_MONEY_TEXT.fromAccountPlaceholder);
      await expect(sendMoneyPage.payeeSelect).toHaveAccessibleName(SEND_MONEY_TEXT.payeeLabel);
      await expect(sendMoneyPage.payeeValue).toHaveText(SEND_MONEY_TEXT.payeePlaceholder);
      await expect(sendMoneyPage.addPayeeButton).toHaveAccessibleName(SEND_MONEY_TEXT.addPayee);

      await expect(sendMoneyPage.amountInput).toHaveAccessibleName(SEND_MONEY_TEXT.amountLabel);
      await expect(sendMoneyPage.amountInput).toHaveAttribute('placeholder', SEND_MONEY_TEXT.amountPlaceholder);
      await expect(sendMoneyPage.currencyPrefix(SEND_MONEY_TEXT.currencyPrefix)).toBeVisible();
      await expect(sendMoneyPage.noteInput).toHaveAccessibleName(SEND_MONEY_TEXT.noteLabel);
      await expect(sendMoneyPage.noteInput).toHaveAttribute('placeholder', SEND_MONEY_TEXT.notePlaceholder);

      await expect(sendMoneyPage.reviewButton).toHaveText(SEND_MONEY_TEXT.reviewSend);
      await expect(sendMoneyPage.cancelLink).toHaveText(SEND_MONEY_TEXT.cancel);
    },
  );

  test(
    'SB-9-SEND-002 [POS] Review & Send with account, payee, amount and note opens a review of those details',
    { tag: ['@smoke', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage, appState }) => {
      await sendMoneyPage.openFromOptions();
      await expect(sendMoneyPage.fromOptions).toHaveText([...SEND_FROM_OPTIONS]);
      await sendMoneyPage.closeOptions();
      await sendMoneyPage.openPayeeOptions();
      await expect(sendMoneyPage.payeeOptions).toHaveText([...PAYEE_OPTIONS]);
      await sendMoneyPage.closeOptions();

      await sendMoneyPage.fillSend(SAMPLE_SEND);
      await sendMoneyPage.review();

      await expect(sendMoneyPage.confirmDialog).toBeVisible();
      await expect(sendMoneyPage.confirmDialog).toContainText(SEND_MONEY_TEXT.confirmTitle);
      await expect(sendMoneyPage.confirmSummary).toContainText(SAMPLE_SEND.fromAccount);
      await expect(sendMoneyPage.confirmSummary).toContainText(SAMPLE_SEND.payee);
      await expect(sendMoneyPage.confirmSummary).toContainText(SAMPLE_SEND.reviewAmount);
      await expect(sendMoneyPage.confirmSummary).toContainText(SAMPLE_SEND.note);
      await expect(sendMoneyPage.confirmButton).toHaveText(SEND_MONEY_TEXT.confirmSend);
      await expect(sendMoneyPage.cancelConfirmButton).toHaveText(SEND_MONEY_TEXT.cancel);
      await sendMoneyPage.expectPath(URL_PATTERNS.sendMoney);

      expect(await appState.accountBalance(USERS.standard.username, SEND_MONEY_SEED.checking.name)).toBe(
        SEND_MONEY_SEED.checking.balance,
      );
    },
  );

  test(
    'SB-9-SEND-003 [EDGE] Sending the full available balance succeeds and updates balance and transactions',
    { tag: ['@sanity', '@send-money', '@mutating', '@SB-9'] },
    async ({ sendMoneyPage, appState }) => {
      const user = USERS.standard.username;

      await sendMoneyPage.fillSend(FULL_BALANCE_SEND);
      await sendMoneyPage.review();
      await sendMoneyPage.confirm();

      await sendMoneyPage.expectPath(URL_PATTERNS.sendMoneyConfirmation);
      await expect(sendMoneyPage.successHeading).toHaveText(SEND_MONEY_TEXT.successHeading);
      await expect(sendMoneyPage.confirmationText(SEND_MONEY_TEXT.successText)).toBeVisible();
      await expect(sendMoneyPage.referenceId).toHaveText(FULL_BALANCE_SEND.referencePattern);
      await expect(sendMoneyPage.confirmedAmount).toHaveText(FULL_BALANCE_SEND.confirmedAmount);

      expect(await appState.accountBalance(user, SEND_MONEY_SEED.checking.name)).toBe(0);
      expect(await appState.accountBalance(user, SEND_MONEY_SEED.savings.name)).toBe(SEND_MONEY_SEED.savings.balance);
      const transactions = await appState.transactions(user);
      expect(transactions).toHaveLength(SEND_MONEY_SEED.transactionCount + 1);
      expect(transactions[0]).toMatchObject(FULL_BALANCE_SEND.transaction);
    },
  );

  test(
    'SB-9-SEND-004 [NEG] Review & Send without a From Account or without a Payee is blocked with a message',
    { tag: ['@sanity', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await sendMoneyPage.review();
      await expect(sendMoneyPage.error).toHaveText(SEND_MONEY_MESSAGES.selectAccount);
      await expect(sendMoneyPage.confirmDialog).toBeHidden();
      await sendMoneyPage.expectPath(URL_PATTERNS.sendMoney);

      await sendMoneyPage.fillSend(NO_PAYEE_SEND);
      await sendMoneyPage.review();
      await expect(sendMoneyPage.error).toHaveText(SEND_MONEY_MESSAGES.selectPayee);
      await expect(sendMoneyPage.confirmDialog).toBeHidden();
      await sendMoneyPage.expectPath(URL_PATTERNS.sendMoney);
    },
  );

  test(
    'SB-9-SEND-005 [POS] After choosing an account and a payee, the fields show their names',
    { tag: ['@feature', '@send-money', '@defect-check', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      test.fail(true, SELECTED_NAMES_DEFECT_REASON);

      await sendMoneyPage.selectFromAccount(SELECTED_NAMES.fromAccount);
      await sendMoneyPage.selectPayee(SELECTED_NAMES.payee);

      await expect(sendMoneyPage.fromValue).toContainText(SELECTED_NAMES.fromAccount);
      await expect(sendMoneyPage.payeeValue).toContainText(SELECTED_NAMES.payee);
    },
  );
});
