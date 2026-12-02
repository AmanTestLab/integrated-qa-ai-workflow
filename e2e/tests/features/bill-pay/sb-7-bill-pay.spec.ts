import { test, expect } from '../../../fixtures';
import {
  BILLERS,
  BILL_PAY_ACCOUNTS,
  BILL_PAY_INPUTS,
  BILL_PAY_TEXT,
  BILL_REFERENCE_PATTERN,
  SCHEDULED_PAYMENT_NET_WORTH,
  URL_PATTERNS,
  USERS,
} from '../../../testData';
import { isoDateFromToday, longDate } from '../../../utils/dates';

// Jira SB-7: Submit a Bill Payment.
// Scenarios: doc/jira-sb-7-test-scenarios.md. Strategy: doc/jira-sb-7-test-strategy.md.

const CHECKING = BILL_PAY_ACCOUNTS.checking;
const CITY_ELECTRIC = BILLERS[0];

test.describe('SB-7 Bill Pay, standard user', () => {
  test.beforeEach(async ({ billPayPage }) => {
    await billPayPage.goto();
  });

  test(
    "SB-7-BILL-001 [POS] From Account dropdown lists the user's accounts and allows selecting one",
    { tag: ['@smoke', '@bill-pay', '@SB-7'] },
    async ({ billPayPage }) => {
      await billPayPage.fromSelect.click();
      await expect(billPayPage.fromOptions).toHaveText([CHECKING.option, BILL_PAY_ACCOUNTS.savings.option]);
      await billPayPage.fromOptions.filter({ hasText: CHECKING.name }).click();

      await billPayPage.fillForm({ biller: CITY_ELECTRIC.name, amount: BILL_PAY_INPUTS.amount });
      await billPayPage.reviewButton.click();
      await expect(billPayPage.dialogSummary).toContainText(CHECKING.name);
    },
  );

  test(
    'SB-7-BILL-002 [POS] Biller search filters the list and selecting a result sets the biller',
    { tag: ['@smoke', '@bill-pay', '@SB-7'] },
    async ({ billPayPage }) => {
      await billPayPage.searchBiller(BILL_PAY_INPUTS.billerSearch);
      await expect(billPayPage.billerOptions).toHaveCount(1);
      await expect(billPayPage.billerOptions).toContainText(CITY_ELECTRIC.name);

      await billPayPage.billerOptions.click();
      await expect(billPayPage.billerSelectedSummary).toContainText(CITY_ELECTRIC.name);
      await expect(billPayPage.billerSelectedSummary).toContainText(`Ref: ${CITY_ELECTRIC.reference}`);
    },
  );

  test(
    'SB-7-BILL-007 [POS] Review Payment opens the Confirm Bill Payment dialog with the entered values',
    { tag: ['@smoke', '@bill-pay', '@SB-7'] },
    async ({ billPayPage }) => {
      await billPayPage.review({
        fromAccount: CHECKING.name,
        biller: CITY_ELECTRIC.name,
        amount: BILL_PAY_INPUTS.amount,
      });

      await expect(billPayPage.dialog).toContainText(BILL_PAY_TEXT.dialogTitle);
      await expect(billPayPage.dialogSummary).toContainText(CHECKING.name);
      await expect(billPayPage.dialogSummary).toContainText(CITY_ELECTRIC.name);
      await expect(billPayPage.dialogSummary).toContainText(CITY_ELECTRIC.reference);
      await expect(billPayPage.dialogSummary).toContainText(BILL_PAY_INPUTS.amountDisplay);
      await expect(billPayPage.confirmButton).toBeVisible();
      await expect(billPayPage.cancelDialogButton).toBeVisible();
    },
  );

  test(
    'SB-7-BILL-009 [NEG] Zero or negative amount is rejected',
    { tag: ['@sanity', '@bill-pay', '@SB-7'] },
    async ({ page, billPayPage }) => {
      await billPayPage.fillForm({ fromAccount: CHECKING.name, biller: CITY_ELECTRIC.name });

      for (const amount of [BILL_PAY_INPUTS.zeroAmount, BILL_PAY_INPUTS.negativeAmount]) {
        await billPayPage.amountInput.fill(amount);
        // The message text is the browser's, so check the validity state and the minimum it names.
        const validity = await billPayPage.validity(billPayPage.amountInput);
        expect(validity.rangeUnderflow).toBe(true);
        expect(validity.message).toContain(BILL_PAY_INPUTS.minimumAmountText);

        await billPayPage.reviewButton.click();
        await expect(billPayPage.dialog).toBeHidden();
        await expect(page).toHaveURL(URL_PATTERNS.billPay);
      }
    },
  );

  test(
    'SB-7-BILL-010 [NEG] Amount above the selected account\'s balance is rejected',
    { tag: ['@sanity', '@bill-pay', '@mutating', '@SB-7'] },
    async ({ page, billPayPage, appState }) => {
      await billPayPage.review({
        fromAccount: CHECKING.name,
        biller: CITY_ELECTRIC.name,
        amount: BILL_PAY_INPUTS.overBalanceAmount,
      });
      await expect(billPayPage.dialog).toBeVisible();
      await billPayPage.confirmButton.click();

      await expect(billPayPage.error).toHaveText(BILL_PAY_TEXT.insufficientFunds);
      await expect(page).toHaveURL(URL_PATTERNS.billPay);
      const accounts = await appState.accounts(USERS.standard.username);
      expect(accounts.find((account) => account.name === CHECKING.name)?.balance).toBe(CHECKING.balance);
    },
  );

  test(
    'SB-7-BILL-014 [POS] Confirming a future-dated payment shows it as scheduled',
    { tag: ['@sanity', '@bill-pay', '@mutating', '@SB-7'] },
    async ({ page, billPayPage, appState }) => {
      const futureDate = isoDateFromToday(BILL_PAY_INPUTS.futureDays);
      const transactionsBefore = await appState.transactionCount(USERS.standard.username);

      await billPayPage.reviewAndConfirm({
        fromAccount: CHECKING.name,
        biller: CITY_ELECTRIC.name,
        amount: BILL_PAY_INPUTS.amount,
        date: futureDate,
        memo: BILL_PAY_INPUTS.memo,
      });

      await expect(page).toHaveURL(URL_PATTERNS.billPayConfirmation);
      await expect(billPayPage.successHeading).toHaveText(BILL_PAY_TEXT.scheduledTitle);
      await expect(billPayPage.referenceId).toHaveText(BILL_REFERENCE_PATTERN);
      await expect(billPayPage.confirmedFromAccount).toHaveText(CHECKING.name);
      await expect(billPayPage.confirmedBiller).toHaveText(CITY_ELECTRIC.name);
      await expect(billPayPage.confirmedAmount).toHaveText(BILL_PAY_INPUTS.amountDisplay);
      await expect(billPayPage.confirmedDate).toHaveText(longDate(futureDate));
      await expect(billPayPage.confirmedMemo).toHaveText(BILL_PAY_INPUTS.memo);
      // Queued, not posted: no transaction is added to the ledger.
      expect(await appState.transactionCount(USERS.standard.username)).toBe(transactionsBefore);
    },
  );

  test(
    'SB-7-BILL-016 [SEC] Memo containing markup is shown as plain text',
    { tag: ['@sanity', '@bill-pay', '@security', '@mutating', '@SB-7'] },
    async ({ page, billPayPage }) => {
      await billPayPage.reviewAndConfirm({
        fromAccount: CHECKING.name,
        biller: CITY_ELECTRIC.name,
        amount: BILL_PAY_INPUTS.amount,
        date: isoDateFromToday(BILL_PAY_INPUTS.futureDays),
        memo: BILL_PAY_INPUTS.markupMemo,
      });

      await expect(page).toHaveURL(URL_PATTERNS.billPayConfirmation);
      await expect(billPayPage.confirmedMemo).toHaveText(BILL_PAY_INPUTS.markupMemo);
      await expect(billPayPage.confirmedMemo.locator('b')).toHaveCount(0);
    },
  );

  test(
    'SB-7-BILL-003 [POS] Biller list shows all ten seeded billers before searching',
    { tag: ['@feature', '@bill-pay', '@SB-7'] },
    async ({ billPayPage }) => {
      await billPayPage.billerSearch.click();

      await expect(billPayPage.billerOptions).toHaveCount(BILLERS.length);
      for (const [index, biller] of BILLERS.entries()) {
        await expect(billPayPage.billerOptions.nth(index)).toContainText(biller.name);
        await expect(billPayPage.billerOptions.nth(index)).toContainText(`Ref: ${biller.reference}`);
      }
    },
  );

  test(
    'SB-7-BILL-004 [POS] Payment amount accepts a decimal value',
    { tag: ['@feature', '@bill-pay', '@SB-7'] },
    async ({ billPayPage }) => {
      await billPayPage.review({
        fromAccount: CHECKING.name,
        biller: CITY_ELECTRIC.name,
        amount: BILL_PAY_INPUTS.amount,
      });

      await expect(billPayPage.dialogSummary).toContainText(BILL_PAY_INPUTS.amountDisplay);
    },
  );

  test(
    'SB-7-BILL-005 [POS] Payment date defaults to today and accepts another date',
    { tag: ['@feature', '@bill-pay', '@SB-7'] },
    async ({ billPayPage }) => {
      await expect(billPayPage.dateInput).toHaveValue(isoDateFromToday(0));

      const futureDate = isoDateFromToday(BILL_PAY_INPUTS.futureDays);
      await billPayPage.review({
        fromAccount: CHECKING.name,
        biller: CITY_ELECTRIC.name,
        amount: BILL_PAY_INPUTS.amount,
        date: futureDate,
      });

      await expect(billPayPage.dialogSummary).toContainText(futureDate);
    },
  );

  test(
    'SB-7-BILL-006 [POS] Memo is optional and, when entered, appears on the confirmation page',
    { tag: ['@feature', '@bill-pay', '@mutating', '@SB-7'] },
    async ({ page, billPayPage }) => {
      await billPayPage.review({ fromAccount: CHECKING.name, biller: CITY_ELECTRIC.name, amount: BILL_PAY_INPUTS.amount });
      await expect(billPayPage.dialog).toBeVisible();
      await billPayPage.cancelDialogButton.click();
      await expect(billPayPage.dialog).toBeHidden();

      await billPayPage.memoInput.fill(BILL_PAY_INPUTS.memo);
      await billPayPage.reviewButton.click();
      await billPayPage.confirmButton.click();

      await expect(page).toHaveURL(URL_PATTERNS.billPayConfirmation);
      await expect(billPayPage.confirmedMemo).toHaveText(BILL_PAY_INPUTS.memo);
    },
  );

  test(
    'SB-7-BILL-008 [NEG] Review Payment with required fields empty does not open the dialog and shows a message',
    { tag: ['@feature', '@bill-pay', '@SB-7'] },
    async ({ page, billPayPage }) => {
      // Each missing field shows its own message, checked in the order the form validates them.
      const steps = [
        { fill: async () => {}, message: BILL_PAY_TEXT.selectAccountError },
        { fill: () => billPayPage.selectFromAccount(CHECKING.name), message: BILL_PAY_TEXT.selectBillerError },
        { fill: () => billPayPage.selectBiller(CITY_ELECTRIC.name), message: BILL_PAY_TEXT.validAmountError },
      ];
      for (const step of steps) {
        await step.fill();
        await billPayPage.reviewButton.click();
        await expect(billPayPage.error).toHaveText(step.message);
        await expect(billPayPage.dialog).toBeHidden();
        await expect(page).toHaveURL(URL_PATTERNS.billPay);
      }
    },
  );

  test(
    'SB-7-BILL-011 [NEG] Past payment date is not accepted',
    { tag: ['@feature', '@bill-pay', '@SB-7'] },
    async ({ page, billPayPage }) => {
      await billPayPage.fillForm({
        fromAccount: CHECKING.name,
        biller: CITY_ELECTRIC.name,
        amount: BILL_PAY_INPUTS.amount,
        date: isoDateFromToday(BILL_PAY_INPUTS.pastDays),
      });

      // The message text is the browser's and carries the date in its locale, so check the validity state.
      expect((await billPayPage.validity(billPayPage.dateInput)).rangeUnderflow).toBe(true);
      await billPayPage.reviewButton.click();
      await expect(billPayPage.dialog).toBeHidden();
      await expect(page).toHaveURL(URL_PATTERNS.billPay);
    },
  );

  test(
    'SB-7-BILL-012 [EDGE] Biller search with no matching text shows an empty result',
    { tag: ['@feature', '@bill-pay', '@SB-7'] },
    async ({ billPayPage }) => {
      await billPayPage.searchBiller(BILL_PAY_INPUTS.billerSearchNoMatch);

      await expect(billPayPage.billerOptions).toHaveCount(0);
      await expect(billPayPage.billerNoResults).toHaveText(BILL_PAY_TEXT.noBillerMatch(BILL_PAY_INPUTS.billerSearchNoMatch));
    },
  );

  test(
    'SB-7-BILL-013 [EDGE] Amount at the smallest value (0.01) is accepted',
    { tag: ['@feature', '@bill-pay', '@SB-7'] },
    async ({ billPayPage }) => {
      await billPayPage.review({
        fromAccount: CHECKING.name,
        biller: CITY_ELECTRIC.name,
        amount: BILL_PAY_INPUTS.smallestAmount,
      });

      await expect(billPayPage.dialogSummary).toContainText(BILL_PAY_INPUTS.smallestAmountDisplay);
    },
  );

  test(
    'SB-7-BILL-015 [EDGE] Future-dated payment does not debit the account until its date',
    { tag: ['@feature', '@bill-pay', '@mutating', '@SB-7'] },
    async ({ page, billPayPage, dashboardPage, appState }) => {
      await billPayPage.reviewAndConfirm({
        fromAccount: CHECKING.name,
        biller: CITY_ELECTRIC.name,
        amount: BILL_PAY_INPUTS.amount,
        date: isoDateFromToday(BILL_PAY_INPUTS.futureDays),
      });
      await expect(page).toHaveURL(URL_PATTERNS.billPayConfirmation);

      const accounts = await appState.accounts(USERS.standard.username);
      expect(accounts.find((account) => account.name === CHECKING.name)?.balance).toBe(CHECKING.balance);
      await dashboardPage.goto();
      await expect(dashboardPage.netWorthValue).toHaveText(SCHEDULED_PAYMENT_NET_WORTH);
    },
  );
});
