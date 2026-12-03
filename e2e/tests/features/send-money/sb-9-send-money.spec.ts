import { test, expect } from '../../../fixtures';
import { EMPTY_STORAGE_STATE } from '../../../auth/roles';
import {
  PAYEES,
  REVIEW_ROWS,
  ROUTES,
  SEND_ACCOUNTS,
  SEND_AMOUNTS,
  SEND_MONEY_DEFECTS,
  SEND_MONEY_MESSAGES,
  SEND_MONEY_TEXT,
  SEND_NOTES,
  SEND_REFERENCE_PATTERN,
  URL_PATTERNS,
  USERS,
  sendTransactionDescription,
} from '../../../testData';
import { formatDisplayDate } from '../../../utils/dates';

// Jira SB-9: Send Money.
// Scenarios: doc/jira-sb-9-test-scenarios.md. Strategy: doc/jira-sb-9-test-strategy.md.
// Every test starts from the seed session, so sends change only the test's own browser state.

const USER = USERS.standard.username;
const { checking, savings } = SEND_ACCOUNTS;

const STANDARD_SEND = {
  from: checking.name,
  payee: PAYEES.rahul.name,
  amount: SEND_AMOUNTS.standard.input,
  note: SEND_NOTES.standard,
};

test.describe('SB-9 Send Money', () => {
  test.beforeEach(async ({ sendMoneyPage }) => {
    await sendMoneyPage.goto();
  });

  test(
    'SB-9-SEND-001 [POS] Send Money page shows its heading and the full form',
    { tag: ['@smoke', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await expect(sendMoneyPage.title).toHaveText(SEND_MONEY_TEXT.heading);
      await expect(sendMoneyPage.subtitle).toHaveText(SEND_MONEY_TEXT.subtitle);
      await expect(sendMoneyPage.formLabels).toHaveText([...SEND_MONEY_TEXT.formLabels]);
      await expect(sendMoneyPage.fromSelectedValue).toHaveText(SEND_MONEY_TEXT.accountPlaceholder);
      await expect(sendMoneyPage.payeeSelectedValue).toHaveText(SEND_MONEY_TEXT.payeePlaceholder);
      await expect(sendMoneyPage.addPayeeButton).toHaveText(SEND_MONEY_TEXT.addPayee);
      await expect(sendMoneyPage.currencyPrefix).toBeVisible();
      await expect(sendMoneyPage.amountInput).toHaveAttribute('placeholder', SEND_MONEY_TEXT.amountPlaceholder);
      await expect(sendMoneyPage.noteInput).toBeVisible();
      await expect(sendMoneyPage.reviewButton).toHaveText(SEND_MONEY_TEXT.review);
      await expect(sendMoneyPage.cancelButton).toHaveText(SEND_MONEY_TEXT.cancel);
    },
  );

  test(
    'SB-9-SEND-006 [POS] Review & Send with valid details and a note opens the review with those details',
    { tag: ['@smoke', '@send-money', '@SB-9'] },
    async ({ page, sendMoneyPage, appState }) => {
      await sendMoneyPage.fillAndReview(STANDARD_SEND);

      await expect(sendMoneyPage.reviewTitle).toHaveText(SEND_MONEY_TEXT.reviewTitle);
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.from)).toHaveText(checking.name);
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.to)).toHaveText(PAYEES.rahul.name);
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.amount)).toHaveText(SEND_AMOUNTS.standard.display);
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.note)).toHaveText(SEND_NOTES.standard);
      await expect(sendMoneyPage.reviewCancelButton).toHaveText(SEND_MONEY_TEXT.reviewCancel);
      await expect(sendMoneyPage.confirmButton).toHaveText(SEND_MONEY_TEXT.confirm);
      await expect(page).toHaveURL(URL_PATTERNS.sendMoney);
      expect((await appState.account(USER, checking.name)).balance).toBe(checking.balance);
    },
  );

  test(
    'SB-9-SEND-007 [POS] Confirm & Send completes the payment and updates balance and transactions',
    { tag: ['@smoke', '@send-money', '@mutating', '@SB-9'] },
    async ({ page, sendMoneyPage, appState }) => {
      const transactionsBefore = (await appState.transactions(USER)).length;

      await sendMoneyPage.send(STANDARD_SEND);

      await expect(page).toHaveURL(URL_PATTERNS.sendMoneyConfirmation);
      await expect(sendMoneyPage.successHeading).toHaveText(SEND_MONEY_TEXT.successHeading);
      await expect(sendMoneyPage.successSubtitle).toHaveText(SEND_MONEY_TEXT.successSubtitle);
      await expect(sendMoneyPage.referenceNumber).toHaveText(SEND_REFERENCE_PATTERN);
      await expect(sendMoneyPage.confirmedFrom).toHaveText(checking.name);
      await expect(sendMoneyPage.confirmedTo).toHaveText(PAYEES.rahul.name);
      await expect(sendMoneyPage.confirmedAmount).toHaveText(SEND_AMOUNTS.standard.display);
      await expect(sendMoneyPage.confirmedDate).toHaveText(formatDisplayDate(new Date()));
      await expect(sendMoneyPage.confirmedNote).toHaveText(SEND_NOTES.standard);

      expect((await appState.account(USER, checking.name)).balance).toBe(checking.balance - SEND_AMOUNTS.standard.value);
      expect(await appState.transactions(USER)).toHaveLength(transactionsBefore + 1);
      const latest = await appState.latestTransaction(USER);
      expect(latest.description).toBe(sendTransactionDescription(PAYEES.rahul.name, SEND_NOTES.standard));
      expect(latest.amount).toBe(-SEND_AMOUNTS.standard.value);
      expect(latest.type).toBe('debit');
    },
  );

  test(
    'SB-9-SEND-009 [NEG] Review & Send without a From Account is blocked',
    { tag: ['@smoke', '@send-money', '@SB-9'] },
    async ({ page, sendMoneyPage }) => {
      await sendMoneyPage.review();

      await expect(sendMoneyPage.error).toHaveText(SEND_MONEY_MESSAGES.selectAccount);
      await expect(sendMoneyPage.reviewDialog).toHaveCount(0);
      await expect(page).toHaveURL(URL_PATTERNS.sendMoney);
    },
  );

  test(
    'SB-9-SEND-010 [NEG] Review & Send without a payee is blocked',
    { tag: ['@smoke', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await sendMoneyPage.fillForm({ from: checking.name, amount: SEND_AMOUNTS.standard.input });
      await sendMoneyPage.review();

      await expect(sendMoneyPage.error).toHaveText(SEND_MONEY_MESSAGES.selectPayee);
      await expect(sendMoneyPage.reviewDialog).toHaveCount(0);
    },
  );

  test(
    'SB-9-SEND-002 [POS] From Account list shows the user\'s accounts with balances',
    { tag: ['@sanity', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await sendMoneyPage.openFromOptions();

      await expect(sendMoneyPage.fromOptions).toHaveText([checking.option, savings.option]);
    },
  );

  test(
    'SB-9-SEND-003 [POS] Selected From Account is shown by its name',
    { tag: ['@sanity', '@send-money', '@defect-check', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      test.fail(true, SEND_MONEY_DEFECTS.accountShownAsId);

      await sendMoneyPage.selectFromAccount(checking.name);

      await expect(sendMoneyPage.fromSelectedValue).toContainText(checking.name);
    },
  );

  test(
    'SB-9-SEND-004 [POS] Payee list shows saved payees with name and bank',
    { tag: ['@sanity', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await sendMoneyPage.openPayeeOptions();

      await expect(sendMoneyPage.payeeOptions).toHaveText([PAYEES.rahul.option, PAYEES.priya.option, PAYEES.amit.option]);
    },
  );

  test(
    'SB-9-SEND-005 [POS] Selected payee is shown by its name',
    { tag: ['@sanity', '@send-money', '@defect-check', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      test.fail(true, SEND_MONEY_DEFECTS.payeeShownAsId);

      await sendMoneyPage.selectPayee(PAYEES.rahul.name);

      await expect(sendMoneyPage.payeeSelectedValue).toContainText(PAYEES.rahul.name);
    },
  );

  test(
    'SB-9-SEND-008 [POS] Review without a note sends without a Note row',
    { tag: ['@sanity', '@send-money', '@mutating', '@SB-9'] },
    async ({ page, sendMoneyPage }) => {
      await sendMoneyPage.fillAndReview({ ...STANDARD_SEND, note: undefined });

      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.from)).toHaveText(checking.name);
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.to)).toHaveText(PAYEES.rahul.name);
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.amount)).toHaveText(SEND_AMOUNTS.standard.display);
      await expect(sendMoneyPage.reviewRow(REVIEW_ROWS.note)).toHaveCount(0);

      await sendMoneyPage.confirm();

      await expect(page).toHaveURL(URL_PATTERNS.sendMoneyConfirmation);
      await expect(sendMoneyPage.successHeading).toHaveText(SEND_MONEY_TEXT.successHeading);
    },
  );

  test(
    'SB-9-SEND-011 [EDGE] Sending the full available balance succeeds and empties the account',
    { tag: ['@sanity', '@send-money', '@mutating', '@SB-9'] },
    async ({ sendMoneyPage, appState }) => {
      const transactionsBefore = (await appState.transactions(USER)).length;

      await sendMoneyPage.fillAndReview({ from: checking.name, payee: PAYEES.priya.name, amount: SEND_AMOUNTS.fullChecking.input });
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.amount)).toHaveText(SEND_AMOUNTS.fullChecking.display);
      await sendMoneyPage.confirm();

      await expect(sendMoneyPage.successHeading).toHaveText(SEND_MONEY_TEXT.successHeading);
      const account = await appState.account(USER, checking.name);
      expect(account.balance).toBe(0);
      expect(account.isOverdrawn ?? false).toBe(false);
      expect((await appState.account(USER, savings.name)).balance).toBe(savings.balance);
      expect(await appState.transactions(USER)).toHaveLength(transactionsBefore + 1);
    },
  );

  test(
    'SB-9-SEND-012 [NEG] Review & Send without an amount is blocked',
    { tag: ['@sanity', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await sendMoneyPage.fillForm({ from: checking.name, payee: PAYEES.rahul.name });
      await sendMoneyPage.review();

      await expect(sendMoneyPage.error).toHaveText(SEND_MONEY_MESSAGES.invalidAmount);
      await expect(sendMoneyPage.reviewDialog).toHaveCount(0);
    },
  );

  test(
    'SB-9-SEND-013 [NEG] Amount of zero is rejected',
    { tag: ['@sanity', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await sendMoneyPage.fillForm({ from: checking.name, payee: PAYEES.rahul.name, amount: SEND_AMOUNTS.zero });
      await sendMoneyPage.review();

      await expect(sendMoneyPage.error).toHaveText(SEND_MONEY_MESSAGES.invalidAmount);
      await expect(sendMoneyPage.reviewDialog).toHaveCount(0);
    },
  );

  test(
    'SB-9-SEND-015 [EDGE] Amount one cent above the balance is blocked at confirm',
    { tag: ['@sanity', '@send-money', '@mutating', '@SB-9'] },
    async ({ page, sendMoneyPage, appState }) => {
      await sendMoneyPage.fillAndReview({ from: checking.name, payee: PAYEES.amit.name, amount: SEND_AMOUNTS.overChecking.input });
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.amount)).toHaveText(SEND_AMOUNTS.overChecking.display);

      await sendMoneyPage.confirm();

      await expect(sendMoneyPage.error).toHaveText(SEND_MONEY_MESSAGES.insufficientFunds(checking.balanceText));
      await expect(sendMoneyPage.reviewDialog).toBeVisible();
      await expect(page).toHaveURL(URL_PATTERNS.sendMoney);
      expect((await appState.account(USER, checking.name)).balance).toBe(checking.balance);
    },
  );

  test(
    'SB-9-SEND-021 [POS] Send from High-Yield Savings debits the savings account',
    { tag: ['@sanity', '@send-money', '@mutating', '@SB-9'] },
    async ({ page, sendMoneyPage, appState }) => {
      await sendMoneyPage.fillAndReview({ from: savings.name, payee: PAYEES.amit.name, amount: SEND_AMOUNTS.savings.input });
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.from)).toHaveText(savings.name);
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.to)).toHaveText(PAYEES.amit.name);
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.amount)).toHaveText(SEND_AMOUNTS.savings.display);

      await sendMoneyPage.confirm();

      await expect(page).toHaveURL(URL_PATTERNS.sendMoneyConfirmation);
      await expect(sendMoneyPage.confirmedFrom).toHaveText(savings.name);
      await expect(sendMoneyPage.confirmedAmount).toHaveText(SEND_AMOUNTS.savings.display);
      expect((await appState.account(USER, savings.name)).balance).toBe(savings.balance - SEND_AMOUNTS.savings.value);
      expect((await appState.account(USER, checking.name)).balance).toBe(checking.balance);
      const latest = await appState.latestTransaction(USER);
      expect(latest.accountId).toBe(savings.id);
      expect(latest.description).toBe(sendTransactionDescription(PAYEES.amit.name));
      expect(latest.amount).toBe(-SEND_AMOUNTS.savings.value);
      expect(latest.type).toBe('debit');
    },
  );

  test(
    'SB-9-SEND-023 [SEC] Markup in the note is shown as plain text',
    { tag: ['@sanity', '@send-money', '@security', '@mutating', '@SB-9'] },
    async ({ page, sendMoneyPage }) => {
      const consoleErrors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });

      await sendMoneyPage.fillAndReview({ ...STANDARD_SEND, note: SEND_NOTES.markup });

      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.note)).toHaveText(SEND_NOTES.markup);
      await expect(sendMoneyPage.markupElementsIn(sendMoneyPage.reviewSummary)).toHaveCount(0);

      await sendMoneyPage.confirm();

      await expect(sendMoneyPage.confirmedNote).toHaveText(SEND_NOTES.markup);
      await expect(sendMoneyPage.markupElementsIn(sendMoneyPage.confirmationSummary)).toHaveCount(0);
      expect(consoleErrors).toEqual([]);
    },
  );

  test(
    'SB-9-SEND-014 [NEG] Negative amount is rejected',
    { tag: ['@feature', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await sendMoneyPage.fillForm({ from: checking.name, payee: PAYEES.rahul.name, amount: SEND_AMOUNTS.negative });
      await sendMoneyPage.review();

      await expect(sendMoneyPage.error).toHaveText(SEND_MONEY_MESSAGES.invalidAmount);
      await expect(sendMoneyPage.reviewDialog).toHaveCount(0);
    },
  );

  test(
    'SB-9-SEND-016 [POS] Cancel in the review dialog returns to the form without sending',
    { tag: ['@feature', '@send-money', '@SB-9'] },
    async ({ page, sendMoneyPage, appState }) => {
      const transactionsBefore = (await appState.transactions(USER)).length;
      await sendMoneyPage.fillAndReview(STANDARD_SEND);

      await sendMoneyPage.reviewCancelButton.click();

      await expect(sendMoneyPage.reviewDialog).toHaveCount(0);
      await expect(page).toHaveURL(URL_PATTERNS.sendMoney);
      expect((await appState.account(USER, checking.name)).balance).toBe(checking.balance);
      expect(await appState.transactions(USER)).toHaveLength(transactionsBefore);
    },
  );

  test(
    'SB-9-SEND-017 [POS] Cancel on the form returns to the dashboard',
    { tag: ['@feature', '@send-money', '@SB-9'] },
    async ({ page, sendMoneyPage }) => {
      await sendMoneyPage.cancelButton.click();

      await expect(page).toHaveURL(URL_PATTERNS.dashboard);
    },
  );

  test(
    'SB-9-SEND-018 [EDGE] Empty form shows only the first missing-field message',
    { tag: ['@feature', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await sendMoneyPage.review();

      await expect(sendMoneyPage.error).toHaveCount(1);
      await expect(sendMoneyPage.error).toHaveText(SEND_MONEY_MESSAGES.selectAccount);
      await expect(sendMoneyPage.text(SEND_MONEY_MESSAGES.selectPayee)).toHaveCount(0);
      await expect(sendMoneyPage.text(SEND_MONEY_MESSAGES.invalidAmount)).toHaveCount(0);
    },
  );

  test(
    'SB-9-SEND-019 [EDGE] Very long note is accepted and shown in full on review and confirmation',
    { tag: ['@feature', '@send-money', '@defect-check', '@mutating', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      test.fail(true, SEND_MONEY_DEFECTS.longNoteOverflow);

      await sendMoneyPage.fillAndReview({ ...STANDARD_SEND, note: SEND_NOTES.longUnbroken });

      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.note)).toHaveText(SEND_NOTES.longUnbroken);
      expect(await sendMoneyPage.hasHorizontalOverflow(sendMoneyPage.reviewDialog)).toBe(false);
      await expect(sendMoneyPage.confirmButton).toBeInViewport();

      await sendMoneyPage.confirm();

      await expect(sendMoneyPage.confirmedNote).toHaveText(SEND_NOTES.longUnbroken);
      expect(await sendMoneyPage.hasHorizontalOverflow(sendMoneyPage.confirmationSummary)).toBe(false);
    },
  );

  test(
    'SB-9-SEND-020 [EDGE] Amount with more than two decimal places is handled consistently',
    { tag: ['@feature', '@send-money', '@defect-check', '@mutating', '@SB-9'] },
    async ({ sendMoneyPage, appState }) => {
      await sendMoneyPage.fillAndReview({ from: checking.name, payee: PAYEES.rahul.name, amount: SEND_AMOUNTS.threeDecimals.input });
      await expect(sendMoneyPage.reviewValue(REVIEW_ROWS.amount)).toHaveText(SEND_AMOUNTS.threeDecimals.display);
      await sendMoneyPage.confirm();
      await expect(sendMoneyPage.confirmedAmount).toHaveText(SEND_AMOUNTS.threeDecimals.display);

      // The amount shown is the rounded one, so the stored amount and the debit must match it.
      test.fail(true, SEND_MONEY_DEFECTS.decimalMismatch);
      expect(await appState.lastSendAmount()).toBe(SEND_AMOUNTS.threeDecimals.roundedValue);
      expect((await appState.latestTransaction(USER)).amount).toBe(-SEND_AMOUNTS.threeDecimals.roundedValue);
      expect((await appState.account(USER, checking.name)).balance).toBe(
        checking.balance - SEND_AMOUNTS.threeDecimals.roundedValue,
      );
    },
  );

  test(
    'SB-9-SEND-022 [POS] Add opens the Add New Payee dialog',
    { tag: ['@feature', '@send-money', '@SB-9'] },
    async ({ sendMoneyPage }) => {
      await sendMoneyPage.addPayeeButton.click();

      await expect(sendMoneyPage.addPayeeDialog).toBeVisible();
      await expect(sendMoneyPage.addPayeeTitle).toHaveText(SEND_MONEY_TEXT.addPayeeTitle);
      await expect(sendMoneyPage.addPayeeFieldLabels).toHaveText([...SEND_MONEY_TEXT.addPayeeLabels]);
      await expect(sendMoneyPage.addPayeeNameInput).toBeVisible();
      await expect(sendMoneyPage.addPayeeBankInput).toBeVisible();
      await expect(sendMoneyPage.addPayeeRoutingInput).toBeVisible();
      await expect(sendMoneyPage.addPayeeAccountInput).toBeVisible();
      await expect(sendMoneyPage.addPayeeCancelButton).toHaveText(SEND_MONEY_TEXT.addPayeeCancel);
      await expect(sendMoneyPage.addPayeeSaveButton).toHaveText(SEND_MONEY_TEXT.addPayeeSave);
    },
  );

  test(
    'SB-9-SEND-025 [SEC] Selected payee\'s account number is masked',
    { tag: ['@feature', '@send-money', '@security', '@mutating', '@SB-9'] },
    async ({ sendMoneyPage, appState }) => {
      const { accountNumber } = await appState.payee(USER, PAYEES.rahul.name);

      await sendMoneyPage.selectPayee(PAYEES.rahul.name);
      await expect(sendMoneyPage.payeeSummary).toHaveText(PAYEES.rahul.summary);
      expect(await sendMoneyPage.bodyText()).not.toContain(accountNumber);

      await sendMoneyPage.fillAndReview({ from: checking.name, amount: SEND_AMOUNTS.standard.input });
      expect(await sendMoneyPage.bodyText()).not.toContain(accountNumber);

      await sendMoneyPage.confirm();
      await expect(sendMoneyPage.successHeading).toHaveText(SEND_MONEY_TEXT.successHeading);
      expect(await sendMoneyPage.bodyText()).not.toContain(accountNumber);
    },
  );
});

test.describe('SB-9 Send Money, signed out', () => {
  test.use({ storageState: EMPTY_STORAGE_STATE });

  test(
    'SB-9-SEND-024 [SEC] Send Money requires a signed-in session',
    { tag: ['@sanity', '@send-money', '@security', '@SB-9'] },
    async ({ page, sendMoneyPage }) => {
      await sendMoneyPage.open(ROUTES.sendMoney);

      await expect(page).toHaveURL(URL_PATTERNS.login);
      await expect(sendMoneyPage.form).toHaveCount(0);
    },
  );
});
