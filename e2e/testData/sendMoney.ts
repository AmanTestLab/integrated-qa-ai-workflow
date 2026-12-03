// Send Money texts and values for SB-9.
// Observed in doc/jira-sb-9-app-mapping.md and doc/jira-sb-9-verification-2026-12-03-2050.md.

export const SEND_MONEY_TEXT = {
  heading: 'Send Money',
  subtitle: 'Pay someone externally',
  formLabels: ['From Account', 'Payee', 'Amount', 'Note (optional)'],
  accountPlaceholder: 'Select account',
  payeePlaceholder: 'Select a payee',
  addPayee: 'Add',
  currencyPrefix: '$',
  amountPlaceholder: '0.00',
  review: 'Review & Send',
  cancel: 'Cancel',
  reviewTitle: 'Confirm Send Money',
  reviewCancel: 'Cancel',
  confirm: 'Confirm & Send',
  successHeading: 'Money Sent Successfully',
  successSubtitle: 'Your payment has been processed.',
  addPayeeTitle: 'Add New Payee',
  addPayeeLabels: ['Payee Name', 'Bank Name', 'Routing Number (9 digits)', 'Account Number'],
  addPayeeCancel: 'Cancel',
  addPayeeSave: 'Add Payee',
} as const;

// Labels of the review dialog rows.
export const REVIEW_ROWS = {
  from: 'From',
  to: 'To',
  amount: 'Amount',
  note: 'Note',
} as const;

export const SEND_MONEY_MESSAGES = {
  selectAccount: 'Please select an account.',
  selectPayee: 'Please select a payee.',
  invalidAmount: 'Please enter a valid amount.',
  insufficientFunds: (available: string): string => `Insufficient funds. Available balance: ${available}.`,
} as const;

// The standard user's seed accounts.
export const SEND_ACCOUNTS = {
  checking: {
    id: 'acc-checking-1',
    name: 'Everyday Checking',
    balance: 4250,
    balanceText: '$4,250.00',
    option: 'Everyday Checking — $4,250.00',
  },
  savings: {
    id: 'acc-savings-1',
    name: 'High-Yield Savings',
    balance: 12800,
    balanceText: '$12,800.00',
    option: 'High-Yield Savings — $12,800.00',
  },
} as const;

// The standard user's seed payees. Full account numbers are read from app state, never stored here.
export const PAYEES = {
  rahul: { name: 'Rahul Sharma', bank: 'Chase Bank', option: 'Rahul Sharma — Chase Bank', summary: 'Chase Bank · ****6789' },
  priya: { name: 'Priya Mehta', bank: 'Bank of America', option: 'Priya Mehta — Bank of America' },
  amit: { name: 'Amit Verma', bank: 'Wells Fargo', option: 'Amit Verma — Wells Fargo' },
} as const;

export const SEND_AMOUNTS = {
  standard: { input: '10', value: 10, display: '$10.00' },
  savings: { input: '100', value: 100, display: '$100.00' },
  fullChecking: { input: '4250', value: 4250, display: '$4,250.00' },
  overChecking: { input: '4250.01', display: '$4,250.01' },
  // Three decimal places; the app displays it rounded to cents.
  threeDecimals: { input: '10.005', roundedValue: 10.01, display: '$10.01' },
  zero: '0',
  negative: '-5',
} as const;

export const SEND_NOTES = {
  standard: 'Dinner',
  longUnbroken: 'N'.repeat(500),
  markup: '<b>Lunch</b> <img src=x>',
} as const;

// Reference number on the confirmation page, for example SND-20261203-5693.
export const SEND_REFERENCE_PATTERN = /^SND-\d{8}-\d{4}$/;

export const sendTransactionDescription = (payee: string, note?: string): string =>
  note ? `Send Money — ${payee} (${note})` : `Send Money — ${payee}`;

export const SEND_MONEY_DEFECTS = {
  accountShownAsId:
    'Defect candidate SB-9-SEND-003: the selected From Account shows its internal ID (acc-checking-1) instead of its name.',
  payeeShownAsId:
    'Defect candidate SB-9-SEND-005: the selected payee shows its internal ID (payee-001) instead of its name.',
  longNoteOverflow:
    'Defect candidate SB-9-SEND-019: a long note without spaces does not wrap and pushes Confirm & Send out of the viewport.',
  decimalMismatch:
    'Defect candidate SB-9-SEND-020: an amount with three decimals is shown rounded to cents but stored and debited unrounded.',
} as const;
