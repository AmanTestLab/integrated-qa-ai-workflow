import { test, expect } from '../../../fixtures';
import { MESSAGES, SEED, XSS_PAYLOAD } from '../../../testData';
import { parseMoney } from '../../../utils/money';
import { parseDisplayDate, isNewestFirst } from '../../../utils/dates';
import { payloadExecuted } from '../../../utils/security';

const amountOf = (row: string) => parseMoney(row.split('\t').pop() ?? '');

test.describe('Transactions', () => {
  test.beforeEach(async ({ transactionsPage }) => {
    await transactionsPage.open();
  });

  test('TXN-001 [POS] Page 1 shows 10 of 18 transactions, newest first', { tag: ['@smoke', '@transactions'] }, async ({ page, transactionsPage }) => {
    await expect(page.getByText(/Showing 1\D+10 of 18/)).toBeVisible();
    await expect(transactionsPage.table.rows).toHaveCount(SEED.transactionsPageSize);
    const dates = (await transactionsPage.table.rowTexts()).map((row) => parseDisplayDate(row.split('\t')[0]));
    expect(isNewestFirst(dates)).toBe(true);
  });

  test('TXN-003 [EDGE] The previous-page control is disabled on page 1', { tag: ['@feature', '@transactions'] }, async ({ transactionsPage }) => {
    await expect(transactionsPage.previousPage).toBeDisabled();
  });

  test('TXN-004 [POS] The account filter shows only that account', { tag: ['@feature', '@transactions'] }, async ({ transactionsPage }) => {
    await transactionsPage.chooseAccount('Everyday Checking');
    const rows = await transactionsPage.table.rowTexts();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row).toContain('Everyday Checking');
  });

  test('TXN-005 [POS] The Credits filter shows only positive amounts', { tag: ['@feature', '@transactions'] }, async ({ transactionsPage }) => {
    await transactionsPage.typeFilter('Credits').click();
    const rows = await transactionsPage.table.rowTexts();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(amountOf(row)).toBeGreaterThan(0);
  });

  test('TXN-006 [POS] The Debits filter shows only negative amounts', { tag: ['@feature', '@transactions'] }, async ({ transactionsPage }) => {
    await transactionsPage.typeFilter('Debits').click();
    const rows = await transactionsPage.table.rowTexts();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(amountOf(row)).toBeLessThan(0);
  });

  test('TXN-007 [POS] Searching for a known description returns that row', { tag: ['@feature', '@transactions'] }, async ({ transactionsPage }) => {
    await transactionsPage.search.fill('Uber');
    await expect(transactionsPage.table.rows).toHaveCount(1);
    await expect(transactionsPage.table.rows.first()).toContainText('Uber');
    await expect(transactionsPage.table.rows.first()).toContainText('Jun 18, 2026');
  });

  test('TXN-009 [NEG] A search with no match shows the empty state', { tag: ['@feature', '@transactions'] }, async ({ page, transactionsPage }) => {
    await transactionsPage.search.fill('zzzzqqq');
    await expect(page.getByText(MESSAGES.noTransactionsMatch)).toBeVisible();
  });

  test('TXN-010 [SEC] A script payload in search is treated as plain text', { tag: ['@sanity', '@transactions', '@security'] }, async ({ page, transactionsPage }) => {
    await transactionsPage.search.fill(XSS_PAYLOAD);
    await expect(page.getByText(MESSAGES.noTransactionsMatch)).toBeVisible();
    expect(await payloadExecuted(page)).toBe(false);
  });
});
