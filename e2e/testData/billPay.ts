// SB-7: Submit a Bill Payment (/bank/bill-pay). Values observed in doc/jira-sb-7-verification-2026-12-02-2215.md.
export const BILL_PAY_TEXT = {
  heading: 'Pay a Bill',
  dialogTitle: 'Confirm Bill Payment',
  scheduledTitle: 'Payment Scheduled',
  selectAccountError: 'Please select an account.',
  selectBillerError: 'Please select a biller.',
  validAmountError: 'Please enter a valid amount.',
  insufficientFunds: 'Insufficient funds. Available balance: $4,250.00.',
  noBillerMatch: (search: string): string => `No billers match "${search}".`,
} as const;

export const BILL_PAY_ACCOUNTS = {
  checking: { name: 'Everyday Checking', option: 'Everyday Checking — $4,250.00', balance: 4250 },
  savings: { name: 'High-Yield Savings', option: 'High-Yield Savings — $12,800.00', balance: 12800 },
} as const;

export const BILLERS = [
  { name: 'City Electric Co.', reference: 'ACC-0042' },
  { name: 'Metro Water Utility', reference: 'ACC-7731' },
  { name: 'FastNet Internet', reference: 'ACC-2219' },
  { name: 'Pacific Gas & Power', reference: 'ACC-3345' },
  { name: 'Skyline Cable TV', reference: 'ACC-5567' },
  { name: 'Verizon Wireless', reference: 'ACC-8890' },
  { name: 'SafeGuard Insurance', reference: 'ACC-1123' },
  { name: 'GreenWaste Disposal', reference: 'ACC-4456' },
  { name: 'StreamMax', reference: 'ACC-9901' },
  { name: 'AT&T Landline', reference: 'ACC-1145' },
] as const;

export const BILL_PAY_INPUTS = {
  billerSearch: 'elec',
  billerSearchNoMatch: 'zzz',
  amount: '25.50',
  amountDisplay: '$25.50',
  smallestAmount: '0.01',
  smallestAmountDisplay: '$0.01',
  zeroAmount: '0',
  negativeAmount: '-5',
  overBalanceAmount: '4250.01',
  memo: 'Dec bill',
  // Non-executing markup payload (SB-7-BILL-016).
  markupMemo: '<b>x</b>',
  futureDays: 7,
  pastDays: -1,
  minimumAmountText: '0.01',
} as const;

export const BILL_REFERENCE_PATTERN = /^BILL-\d{8}-\d{4}$/;

// SB-7-BILL-015: Total Net Worth stays at the seed total after a scheduled payment.
export const SCHEDULED_PAYMENT_NET_WORTH = '$17,050.00';
