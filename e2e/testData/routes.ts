// Page routes, relative to the base URL (env/config.ts adds the trailing slash).
export const ROUTES = {
  login: 'login',
  dashboard: 'dashboard',
  forgotPassword: 'forgot-password',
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

// URL patterns for toHaveURL checks.
export const URL_PATTERNS = {
  login: /\/bank\/login$/,
  dashboard: /\/bank\/dashboard$/,
  forgotPassword: /\/bank\/forgot-password$/,
  accounts: /\/bank\/accounts$/,
  transfer: /\/bank\/transfer$/,
  transferConfirmation: /\/bank\/transfer\/confirmation$/,
  sendMoney: /\/bank\/send-money$/,
  sendMoneyConfirmation: /\/bank\/send-money\/confirmation$/,
  billPay: /\/bank\/bill-pay$/,
  billPayConfirmation: /\/bank\/bill-pay\/confirmation$/,
  transactions: /\/bank\/transactions$/,
  requestedTransactionHistory: /\/bank\/transaction$/,
  applyLoan: /\/bank\/apply-loan$/,
  notifications: /\/bank\/notifications$/,
  profile: /\/bank\/profile$/,
  testCases: /\/bank\/test-cases$/,
} as const;
