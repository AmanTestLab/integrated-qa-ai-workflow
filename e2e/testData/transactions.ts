// Transactions page (/bank/transactions) values for the Jira SB-10 scenarios.
// Seed data for standard_user, read from the live app (doc/jira-sb-10-app-mapping.md).
// The unfiltered list has 18 transactions; the Everyday Checking list has 12. Page size is 10.

export const TXN_PAGE_SIZE = 10;
export const TXN_TOTAL = 18;

export const TXN_FILTER_TEXT = {
  allAccounts: 'All accounts',
  allAccountsValue: 'all',
  noResultsRow: 'No transactions match your filters.',
  noResultsPagination: 'No transactions',
  typeAll: 'All',
  typeCredits: 'Credits',
  typeDebits: 'Debits',
} as const;

export const TXN_SEARCH_UBER = {
  term: 'Uber',
  rowCount: 1,
  date: 'Jun 18, 2026',
  account: 'Everyday Checking',
  description: 'Uber',
  category: 'Transport',
  amount: '-$18.75',
  pageInfo: 'Showing 1–1 of 1',
} as const;

export const TXN_ACCOUNT_CHECKING = {
  account: 'Everyday Checking',
  totalRows: 12,
  pageInfo: 'Showing 1–10 of 12',
} as const;

export const TXN_CREDITS_CHECKING = {
  account: 'Everyday Checking',
  type: 'Credits',
  rowCount: 3,
  pageInfo: 'Showing 1–3 of 3',
  search: 'Direct',
  searchRowCount: 1,
  searchDescription: 'Direct Deposit — ACME Corp',
  searchDate: 'Jun 22, 2026',
  searchCategory: 'Income',
  searchAmount: '+$3,200.00',
  searchPageInfo: 'Showing 1–1 of 1',
} as const;

export const TXN_NO_MATCH_SEARCH = 'zzzz-none';

export const TXN_RESET_START = {
  search: 'Uber',
  type: 'Debits',
  account: 'Everyday Checking',
} as const;

export const TXN_RESET_PAGE_INFO = 'Showing 1–10 of 18';

export const TXN_FIRST_UNFILTERED_ROW = {
  date: 'Jun 22, 2026',
  account: 'Everyday Checking',
  description: 'Direct Deposit — ACME Corp',
} as const;
