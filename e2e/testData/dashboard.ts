import { ROUTES, URL_PATTERNS } from './routes';

// Dashboard, quick actions, sidebar and notification texts and values for SB-5.
// Observed in doc/jira-sb-5-app-mapping.md and doc/jira-sb-5-verification-2026-12-01-2357.md.

export const DASHBOARD_CARDS = {
  netWorth: 'Total Net Worth',
  netChange: 'Net Change',
  income: 'Income',
  expenses: 'Expenses',
  monthCaption: 'This month',
  accountsCaption: (count: number): string => `Across ${count} accounts`,
} as const;

// Card values for each user and state. Amounts are the exact rendered text.
export const DASHBOARD_VALUES = {
  standardSeed: {
    accountCount: 2,
    netWorth: '$17,050.00',
    netChange: '+$0.00',
    income: '+$0.00',
    expenses: '-$0.00',
  },
  overdraftSeed: {
    accountCount: 2,
    netWorth: '$907.82',
  },
} as const;

export const QUICK_ACTIONS_HEADING = 'Quick Actions';

// Quick actions in display order, with the module each one opens.
export const QUICK_ACTIONS = [
  { key: 'transfer', label: 'Transfer Money', url: URL_PATTERNS.transfer, heading: 'Transfer Money' },
  { key: 'send-money', label: 'Send Money', url: URL_PATTERNS.sendMoney, heading: 'Send Money' },
  { key: 'bill-pay', label: 'Pay a Bill', url: URL_PATTERNS.billPay, heading: 'Pay a Bill' },
  { key: 'apply-loan', label: 'Apply for Loan', url: URL_PATTERNS.applyLoan, heading: 'Apply for a Loan' },
  { key: 'transactions', label: 'Transactions', url: URL_PATTERNS.transactions, heading: 'Transactions' },
] as const;

export type QuickActionKey = (typeof QUICK_ACTIONS)[number]['key'];

export function quickAction(key: QuickActionKey): (typeof QUICK_ACTIONS)[number] {
  const action = QUICK_ACTIONS.find((item) => item.key === key);
  if (!action) throw new Error(`Unknown quick action: ${key}`);
  return action;
}

// Sidebar options in display order. `main` and `account` are the two link groups.
export const SIDEBAR_OPTIONS = {
  main: [
    { slug: 'dashboard', label: 'Dashboard', url: URL_PATTERNS.dashboard, heading: 'Welcome back, Alex' },
    { slug: 'accounts', label: 'Accounts', url: URL_PATTERNS.accounts, heading: 'My Accounts' },
    { slug: 'transfer', label: 'Transfer', url: URL_PATTERNS.transfer, heading: 'Transfer Money' },
    { slug: 'send-money', label: 'Send Money', url: URL_PATTERNS.sendMoney, heading: 'Send Money' },
    { slug: 'bill-pay', label: 'Bill Pay', url: URL_PATTERNS.billPay, heading: 'Pay a Bill' },
    { slug: 'transactions', label: 'Transactions', url: URL_PATTERNS.transactions, heading: 'Transactions' },
    { slug: 'apply-loan', label: 'Apply Loan', url: URL_PATTERNS.applyLoan, heading: 'Apply for a Loan' },
  ],
  account: [
    { slug: 'notifications', label: 'Notifications', url: URL_PATTERNS.notifications, heading: 'Notifications' },
    { slug: 'profile', label: 'Profile', url: URL_PATTERNS.profile, heading: 'Profile & Settings' },
    { slug: 'test-cases', label: 'Test Cases', url: URL_PATTERNS.testCases, heading: 'Automation Test Cases' },
  ],
} as const;

export const SIDEBAR_CHECK_ROUTE = ROUTES.accounts;

export const NOTIFICATION_TEXT = {
  seedUnread: 2,
  seedTotal: 4,
  firstUnreadTitle: 'Transfer Completed',
  manyUnread: 12,
  topbarLinkName: (count: number): string => (count > 0 ? `Notifications — ${count} unread` : 'Notifications'),
  sidebarBadgeName: (count: number): string => `${count} unread notification${count === 1 ? '' : 's'}`,
  pageUnreadText: (count: number): string => `${count} unread notification${count === 1 ? '' : 's'}`,
} as const;

// SB-5-DASH-005: a bill payment made today.
export const BILL_PAYMENT = {
  fromAccount: 'Everyday Checking',
  biller: 'City Electric Co.',
  amount: '50',
  after: { netWorth: '$17,000.00', netChange: '-$50.00', income: '+$0.00', expenses: '-$50.00' },
} as const;

// SB-5-DASH-006: a transfer between the user's own accounts, made today.
export const INTERNAL_TRANSFER = {
  fromAccount: 'Everyday Checking',
  toAccount: 'High-Yield Savings',
  amount: '100',
  after: { netWorth: '$17,050.00', netChange: '+$0.00', income: '+$100.00', expenses: '-$100.00' },
} as const;

// SB-5-DASH-010: non-executing markup payload written into the profile first name.
export const DASHBOARD_INPUTS = {
  markupFirstName: '<b>sb5</b>',
} as const;
