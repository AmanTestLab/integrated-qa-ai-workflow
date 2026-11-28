// Test data: seeded values, messages, payloads and routes. Seed values are exact because every
// test context starts from the seeded state (see auth/auth.setup.ts), so they never drift.
export const ROUTES = {
  login: 'login',
  forgotPassword: 'forgot-password',
  dashboard: 'dashboard',
  accounts: 'accounts',
  transfer: 'transfer',
  sendMoney: 'send-money',
  billPay: 'bill-pay',
  transactions: 'transactions',
  applyLoan: 'apply-loan',
  notifications: 'notifications',
  profile: 'profile',
  testCases: 'test-cases',
} as const;

export const MESSAGES = {
  emptyUsername: 'Please enter your username.',
  incorrectCredentials: 'The username or password you entered is incorrect.',
  noTransactionsMatch: 'No transactions match your filters.',
  passwordsDoNotMatch: /do not match|don't match|mismatch/i,
  lowBalanceAlert: 'Your Everyday Checking balance has dropped below $500.',
  accountSuspended: 'Your account has been suspended. Please contact support.',
  frozenNotice: 'Money movement actions are disabled while your account is frozen. Please contact support.',
  addNameRequired: 'Please enter an account name.',
  addTypeRequired: 'Please select an account type.',
  addTermsRequired: 'Please accept the terms and conditions to continue.',
  unknownAccount: "The account acc-does-not-exist doesn't exist.",
} as const;

// Account IDs used in detail routes (/accounts/<id>). The unknown ID is observed to show "Account not found".
export const ACCOUNT_IDS = {
  checking: 'acc-checking-1',
  savings: 'acc-savings-1',
  unknown: 'acc-does-not-exist',
} as const;

// Non-executing XSS probe: if the payload is rendered as HTML, it sets window.__xss. No dialog is raised.
export const XSS_PAYLOAD = '<img src=x onerror="window.__xss=1">';

export const SEED = {
  accounts: [
    { name: 'Everyday Checking', mask: '****4321', type: 'Checking', balance: 4250, status: 'Active' },
    { name: 'High-Yield Savings', mask: '****8765', type: 'Savings', balance: 12800, status: 'Active' },
  ],
  // Overdraft user's accounts (published test user "overdraft_user"; see testData/users.ts).
  overdraftAccounts: [
    { name: 'Everyday Checking', mask: '****4321', type: 'Checking', balance: -342.18, status: 'Overdrawn' },
    { name: 'Emergency Savings', mask: '****8765', type: 'Savings', balance: 1250, status: 'Active' },
  ],
  // Everyday Checking detail page, standard user.
  checkingDetail: {
    currentBalance: 4250,
    summaryPage1: /Showing 1\D+10 of 12/,
    firstRowText: 'Direct Deposit — ACME Corp',
  },
  totalNetWorth: 17050,
  transactionsTotal: 18,
  transactionsPageSize: 10,
  loansTotal: 6,
  loansPageSize: 5,
  unreadNotifications: 2,
  transferAmount: 1,
} as const;

export const TRANSFER_MEMO_PLACEHOLDER = /Rent, vacation fund/;
