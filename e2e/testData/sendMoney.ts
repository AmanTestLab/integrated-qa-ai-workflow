// Send Money (/bank/send-money) texts and values for Jira SB-9.
// Observed in doc/jira-sb-9-app-mapping.md and doc/jira-sb-9-verification-2026-12-08-1837.md.

export const SEND_MONEY_TEXT = {
  title: 'Send Money',
  reviewHeading: 'Confirm Send Money',
  successHeading: 'Money Sent Successfully',
  reviewLabels: { from: 'From', to: 'To', amount: 'Amount', note: 'Note' },
} as const;

export const SEND_MONEY_MESSAGES = {
  selectAccount: 'Please select an account.',
  selectPayee: 'Please select a payee.',
} as const;

// Seed accounts of the standard user, as the From Account options name them, with their balances.
export const SEND_ACCOUNTS = {
  checking: { id: 'acc-checking-1', name: 'Everyday Checking', balance: 4250, balanceText: '$4,250.00' },
  savings: { id: 'acc-savings-1', name: 'High-Yield Savings', balance: 12800, balanceText: '$12,800.00' },
} as const;

// Seed payees (name and bank).
export const SEND_PAYEES = {
  rahul: { name: 'Rahul Sharma', bank: 'Chase Bank' },
  priya: { name: 'Priya Mehta', bank: 'Bank of America' },
} as const;

// Seed transaction count of the standard user before any send.
export const SEED_TRANSACTION_COUNT = 18;

// SB-9-SEND-001 and SB-9-SEND-002: the full Everyday Checking balance, with a note.
export const FULL_BALANCE_SEND = {
  account: SEND_ACCOUNTS.checking,
  payee: SEND_PAYEES.priya,
  amount: '4250',
  amountText: '$4,250.00',
  note: 'Rent share',
  transactionDescription: 'Send Money — Priya Mehta (Rent share)',
  remainingBalanceText: '$0.00',
} as const;

// SB-9-SEND-004: account and amount, no payee.
export const NO_PAYEE_SEND = {
  account: SEND_ACCOUNTS.checking,
  amount: '10',
} as const;

// SB-9-SEND-005: a non-executing markup payload in the note.
export const MARKUP_NOTE_SEND = {
  account: SEND_ACCOUNTS.checking,
  payee: SEND_PAYEES.rahul,
  amount: '25',
  note: '<b>QA</b><img src=x>',
  transactionDescription: 'Send Money — Rahul Sharma (<b>QA</b><img src=x>)',
} as const;

// Reference number shown on the confirmation page, for example SND-20261208-6013.
export const SEND_REFERENCE_PATTERN = /^SND-\d{8}-\d{4}$/;
