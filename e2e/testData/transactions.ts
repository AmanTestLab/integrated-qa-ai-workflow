// Transactions page (SB-10): filter labels, the no-results message and the seeded values for
// Everyday Checking. Observed in doc/jira-sb-10-app-mapping.md.

export const TRANSACTIONS_TEXT = {
  pageTitle: 'Transactions',
  noMatch: 'No transactions match your filters.',
  noResultsCount: 'No transactions',
  typeGroup: 'Filter by transaction type',
} as const;

export const TRANSACTION_FILTERS = {
  allAccounts: 'All accounts',
  everydayChecking: 'Everyday Checking',
  highYieldSavings: 'High-Yield Savings',
  types: {
    all: 'All',
    credits: 'Credits',
    debits: 'Debits',
  },
} as const;

// Pagination text, for example "Showing 1–10 of 18". The table shows 10 rows a page.
export const showingText = (shown: number, total: number): string =>
  `Showing 1–${shown} of ${total}`;

// Everyday Checking seed: 12 transactions, 3 credits and 9 debits.
export const EVERYDAY_CHECKING_SEED = {
  total: 12,
  credits: {
    count: 3,
    descriptions: [
      'Direct Deposit — ACME Corp',
      'Transfer from Savings',
      'Freelance Payment — Design Work',
    ],
    amounts: ['+$3,200.00', '+$500.00', '+$850.00'],
  },
  debits: {
    count: 9,
    descriptions: [
      'Whole Foods Market',
      'City Electric Co.',
      'Amazon.com',
      'Uber',
      'Blue Bottle Coffee',
      'CVS Pharmacy',
      'Netflix Subscription',
      'Safeway',
      'Metro Water Utility',
    ],
    amounts: ['-$87.43', '-$124.50', '-$56.99', '-$18.75', '-$12.50', '-$34.20', '-$15.99', '-$63.11', '-$48.00'],
  },
} as const;

// Full seed: 18 transactions across both accounts.
export const ALL_TRANSACTIONS_SEED = {
  total: 18,
} as const;

// The single Uber row, used for the description search.
export const UBER_TRANSACTION = {
  date: 'Jun 18, 2026',
  account: 'Everyday Checking',
  description: 'Uber',
  amount: '-$18.75',
} as const;

// Search text that matches no seeded transaction.
export const NO_MATCH_SEARCH = 'zzzz-nomatch';
