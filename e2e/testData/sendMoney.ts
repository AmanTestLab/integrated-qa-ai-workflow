// Send Money texts and values for SB-9.
// Observed in doc/jira-sb-9-app-mapping.md (live app, 2026-12-03).

export const SEND_MONEY_TEXT = {
  title: 'Send Money',
  subtitle: 'Pay someone externally',
  fromAccountLabel: 'From Account',
  fromAccountPlaceholder: 'Select account',
  payeeLabel: 'Payee',
  payeePlaceholder: 'Select a payee',
  addPayee: 'Add',
  amountLabel: 'Amount',
  currencyPrefix: '$',
  amountPlaceholder: '0.00',
  noteLabel: 'Note (optional)',
  notePlaceholder: 'e.g. Dinner last night',
  reviewSend: 'Review & Send',
  cancel: 'Cancel',
  confirmTitle: 'Confirm Send Money',
  confirmSend: 'Confirm & Send',
  successHeading: 'Money Sent Successfully',
  successText: 'Your payment has been processed.',
} as const;

export const SEND_MONEY_MESSAGES = {
  selectAccount: 'Please select an account.',
  selectPayee: 'Please select a payee.',
} as const;

// Seed accounts and payees of the standard user, as the dropdown options show them.
export const SEND_FROM_OPTIONS = ['Everyday Checking — $4,250.00', 'High-Yield Savings — $12,800.00'] as const;
export const PAYEE_OPTIONS = [
  'Rahul Sharma — Chase Bank',
  'Priya Mehta — Bank of America',
  'Amit Verma — Wells Fargo',
] as const;

export const SEND_MONEY_SEED = {
  checking: { name: 'Everyday Checking', balance: 4250 },
  savings: { name: 'High-Yield Savings', balance: 12800 },
  transactionCount: 18,
} as const;

// SB-9-SEND-002: the sample send, reviewed but not confirmed.
export const SAMPLE_SEND = {
  fromAccount: 'Everyday Checking',
  payee: 'Priya Mehta',
  amount: '10',
  note: 'QA note',
  reviewAmount: '$10.00',
} as const;

// SB-9-SEND-003: the full balance of Everyday Checking.
export const FULL_BALANCE_SEND = {
  fromAccount: 'Everyday Checking',
  payee: 'Rahul Sharma',
  amount: '4250',
  note: 'QA full balance',
  confirmedAmount: '$4,250.00',
  referencePattern: /^SND-\d{8}-\d{4}$/,
  transaction: {
    description: 'Send Money — Rahul Sharma (QA full balance)',
    amount: -4250,
    type: 'debit',
  },
} as const;

// SB-9-SEND-004: account and amount without a payee.
export const NO_PAYEE_SEND = {
  fromAccount: 'Everyday Checking',
  amount: '10',
} as const;

// SB-9-SEND-005: the names the selected fields should show.
export const SELECTED_NAMES = {
  fromAccount: 'Everyday Checking',
  payee: 'Rahul Sharma',
} as const;

export const SELECTED_NAMES_DEFECT_REASON =
  'Defect candidate SB-9-SEND-005: the selected account and payee show the IDs "acc-checking-1" and "payee-001" instead of their names.';
