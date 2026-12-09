// Transactions page (/bank/transactions) texts and values for SB-11.
// Observed in doc/jira-sb-11-app-mapping.md and doc/jira-sb-11-verification-2026-12-09-1356.md.

export const TRANSACTIONS_TEXT = {
  title: 'Transactions',
  // Header cells as rendered. Category and Amount carry a sort glyph.
  headers: ['Date', 'Account', 'Description', 'Category ↕', 'Amount ↕'],
  downloadButton: 'Download CSV',
} as const;

export const TRANSACTIONS = {
  // Default page size (ticket criterion 4).
  pageSize: 10,
  // Records for the standard user's seed session.
  total: 18,
  // Header row of the exported CSV (the table shows no ID column).
  csvFileName: 'transactions.csv',
  csvHeader: 'ID,Date,Account,Description,Category,Amount',
} as const;

// Record range text. Uses an en dash, as rendered.
export const TRANSACTION_RANGE = {
  page1: 'Showing 1–10 of 18',
  page2: 'Showing 11–18 of 18',
} as const;

// First rows of page 1 for each sort. Page 2 is checked against the full sorted set in the spec.
export const TRANSACTION_SORT_FIRST_ROWS = {
  category: {
    descending: ['Utilities', 'Utilities', 'Transport'],
    ascending: ['Dining', 'Entertainment', 'Groceries'],
  },
  amount: {
    descending: ['+$3,200.00', '+$1,000.00', '+$1,000.00'],
    ascending: ['-$500.00', '-$124.50', '-$87.43'],
  },
} as const;

// Page 1 rows after the Category header is clicked from page 2 (SB-11-TXN-005).
export const TRANSACTION_CATEGORY_DESC_PAGE1_FIRST_ROWS = {
  categories: ['Utilities', 'Utilities', 'Transport'],
  dates: ['Jun 20, 2026', 'Jun 12, 2026', 'Jun 18, 2026'],
} as const;

// Date column of the default view: the newest row first.
export const TRANSACTION_DEFAULT_FIRST_DATE = 'Jun 22, 2026';
