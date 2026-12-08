// Transactions page (/bank/transactions): filter values and observed results.
// Observed on the seed data, 2026-12-08 (doc/jira-sb-10-app-mapping.md). Seed total: SEED_TRANSACTION_COUNT (18).

export const TXN_PAGE_SIZE = 10;

export const TXN_ACCOUNT_OPTIONS = {
  all: 'All accounts',
  checking: 'Everyday Checking',
  savings: 'High-Yield Savings',
} as const;

export const TXN_TYPE_OPTIONS = ['All', 'Credits', 'Debits'] as const;

export const TXN_NO_MATCH_MESSAGE = 'No transactions match your filters.';
export const TXN_NO_TRANSACTIONS_COUNT = 'No transactions';

// The count line, for example "Showing 1–10 of 18".
export function txnCountText(first: number, last: number, total: number): string {
  return `Showing ${first}–${last} of ${total}`;
}

// SB-10-TXN-001: a description search. Matching is case-insensitive substring on the description.
export const TXN_SEARCH_UBER = {
  term: 'Uber',
  descriptions: ['Uber'],
  count: txnCountText(1, 1, 1),
} as const;

// SB-10-TXN-002: the High-Yield Savings account (six rows, in the app's order).
export const TXN_HIGH_YIELD_ROWS = {
  descriptions: [
    'Interest Payment',
    'Transfer to Checking',
    'Monthly Savings Deposit',
    'Interest Payment',
    'Monthly Savings Deposit',
    'Interest Payment',
  ],
  count: txnCountText(1, 6, 6),
} as const;

// SB-10-TXN-003: the type filter totals.
export const TXN_TYPE_TOTALS = {
  debits: { total: 10, count: txnCountText(1, 10, 10) },
  credits: { total: 8, count: txnCountText(1, 8, 8) },
} as const;

// SB-10-TXN-004: Everyday Checking, Credits, search "a" (three rows, in the app's order).
export const TXN_COMBINED = {
  account: TXN_ACCOUNT_OPTIONS.checking,
  type: 'Credits',
  term: 'a',
  descriptions: ['Direct Deposit — ACME Corp', 'Transfer from Savings', 'Freelance Payment — Design Work'],
  count: txnCountText(1, 3, 3),
} as const;

// SB-10-TXN-005: a term with no match, then a reset to the full list.
export const TXN_NO_MATCH_TERM = 'zzzz';
export const TXN_FULL_LIST = {
  firstPageCount: txnCountText(1, 10, 18),
  secondPageCount: txnCountText(11, 18, 18),
} as const;
