import { test, expect } from '../../../fixtures';
import {
  FULL_BALANCE_SEND,
  MARKUP_NOTE_SEND,
  NO_PAYEE_SEND,
  SEED_TRANSACTION_COUNT,
  SEND_ACCOUNTS,
  SEND_MONEY_MESSAGES,
  SEND_MONEY_TEXT,
  SEND_REFERENCE_PATTERN,
  URL_PATTERNS,
  USERS,
} from '../../../testData';
import { isoLocalDate, shortDisplayDate } from '../../../utils/dates';

// Jira SB-9: Send Money.
// Scenarios: doc/jira-sb-9-test-scenarios.md. Strategy: doc/jira-sb-9-test-strategy.md.
// Each test starts from the saved seed session, so a send changes only that test's own state.

const STANDARD = USERS.standard.username;

test.describe('SB-9 Send Money, standard user', () => {
  test.beforeEach(async ({ sendMoneyPage }) => {
    await sendMoneyPage.goto();
  });

  test(
    'SB-9-SEND-001 [POS] Review & Send with account, payee, amount and note opens a review of those details',
    { tag: ['@smoke', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage, appState }) => {
      await sendMoneyPage.fillAndReview({
        account: FULL_BALANCE_SEND.account.name,
        payee: FULL_BALANCE_SEND.payee.name,
        amount: FULL_BALANCE_SEND.amount,
        note: FULL_BALANCE_SEND.note,
      });

      await expect(sendMoneyPage.reviewDialog.getByRole('heading')).toHaveText(SEND_MONEY_TEXT.reviewHeading);
      const labels = SEND_MONEY_TEXT.reviewLabels;
      await expect(sendMoneyPage.reviewValue(labels.from)).toHaveText(FULL_BALANCE_SEND.account.name);
      await expect(sendMoneyPage.reviewValue(labels.to)).toHaveText(FULL_BALANCE_SEND.payee.name);
      await expect(sendMoneyPage.reviewValue(labels.amount)).toHaveText(FULL_BALANCE_SEND.amountText);
      await expect(sendMoneyPage.reviewValue(labels.note)).toHaveText(FULL_BALANCE_SEND.note);

      const balances = (await appState.accounts(STANDARD)).map((account) => account.balance);
      expect(balances).toEqual([SEND_ACCOUNTS.checking.balance, SEND_ACCOUNTS.savings.balance]);
    },
  );

  test(
    'SB-9-SEND-002 [POS] Sending the full available balance succeeds and updates balance and transactions',
    { tag: ['@sanity', '@send-money', '@SB-9', '@mutating'] },
    async ({ sendMoneyPage, appState }) => {
      await sendMoneyPage.fillAndReview({
        account: FULL_BALANCE_SEND.account.name,
        payee: FULL_BALANCE_SEND.payee.name,
        amount: FULL_BALANCE_SEND.amount,
        note: FULL_BALANCE_SEND.note,
      });
      await sendMoneyPage.confirmButton.click();

      await sendMoneyPage.expectPath(URL_PATTERNS.sendMoneyConfirmation);
      await expect(sendMoneyPage.successHeading).toHaveText(SEND_MONEY_TEXT.successHeading);
      await expect(sendMoneyPage.referenceNumber).toHaveText(SEND_REFERENCE_PATTERN);
      await expect(sendMoneyPage.confirmationFrom).toHaveText(FULL_BALANCE_SEND.account.name);
      await expect(sendMoneyPage.confirmationTo).toHaveText(FULL_BALANCE_SEND.payee.name);
      await expect(sendMoneyPage.confirmationAmount).toHaveText(FULL_BALANCE_SEND.amountText);
      await expect(sendMoneyPage.confirmationDate).toHaveText(shortDisplayDate());

      const balances = (await appState.accounts(STANDARD)).map((account) => account.balance);
      expect(balances).toEqual([0, SEND_ACCOUNTS.savings.balance]);

      const transactions = await appState.transactions(STANDARD);
      expect(transactions).toHaveLength(SEED_TRANSACTION_COUNT + 1);
      const sent = transactions.filter((item) => item.description === FULL_BALANCE_SEND.transactionDescription);
      expect(sent).toHaveLength(1);
      expect(sent[0]).toMatchObject({
        accountId: FULL_BALANCE_SEND.account.id,
        amount: -FULL_BALANCE_SEND.account.balance,
        type: 'debit',
        date: isoLocalDate(),
      });
    },
  );

  test(
    'SB-9-SEND-003 [NEG] Review & Send with no From Account shows Please select an account. and does not proceed',
    { tag: ['@sanity', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await sendMoneyPage.reviewButton.click();

      await expect(sendMoneyPage.errorAlert).toHaveText(SEND_MONEY_MESSAGES.selectAccount);
      await sendMoneyPage.expectPath(URL_PATTERNS.sendMoney);
      await expect(sendMoneyPage.reviewDialog).toHaveCount(0);
    },
  );

  test(
    'SB-9-SEND-004 [NEG] Review & Send with account and amount but no Payee is blocked with Please select a payee.',
    { tag: ['@sanity', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage, appState }) => {
      await sendMoneyPage.fillAndReview({ account: NO_PAYEE_SEND.account.name, amount: NO_PAYEE_SEND.amount });

      await expect(sendMoneyPage.errorAlert).toHaveText(SEND_MONEY_MESSAGES.selectPayee);
      await expect(sendMoneyPage.reviewDialog).toHaveCount(0);
      const balances = (await appState.accounts(STANDARD)).map((account) => account.balance);
      expect(balances).toEqual([SEND_ACCOUNTS.checking.balance, SEND_ACCOUNTS.savings.balance]);
    },
  );

  test(
    'SB-9-SEND-005 [SEC] A note containing markup is shown as plain text in the review and confirmation',
    { tag: ['@sanity', '@send-money', '@SB-9', '@security', '@mutating'] },
    async ({ sendMoneyPage, appState }) => {
      const consoleProblems = sendMoneyPage.recordConsoleProblems();
      await sendMoneyPage.fillAndReview({
        account: MARKUP_NOTE_SEND.account.name,
        payee: MARKUP_NOTE_SEND.payee.name,
        amount: MARKUP_NOTE_SEND.amount,
        note: MARKUP_NOTE_SEND.note,
      });

      await expect(sendMoneyPage.reviewValue(SEND_MONEY_TEXT.reviewLabels.note)).toHaveText(MARKUP_NOTE_SEND.note);
      await expect(sendMoneyPage.renderedMarkup(sendMoneyPage.reviewSummary)).toHaveCount(0);

      await sendMoneyPage.confirmButton.click();

      await expect(sendMoneyPage.successHeading).toHaveText(SEND_MONEY_TEXT.successHeading);
      await expect(sendMoneyPage.confirmationNote).toHaveText(MARKUP_NOTE_SEND.note);
      await expect(sendMoneyPage.renderedMarkup(sendMoneyPage.confirmationSummary)).toHaveCount(0);

      expect((await appState.lastSendResult())?.note).toBe(MARKUP_NOTE_SEND.note);
      const descriptions = (await appState.transactions(STANDARD)).map((item) => item.description);
      expect(descriptions).toContain(MARKUP_NOTE_SEND.transactionDescription);
      expect(consoleProblems).toEqual([]);
    },
  );
});
