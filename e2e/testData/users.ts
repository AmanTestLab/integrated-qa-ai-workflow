import { env } from '../env/config';

// Project file. Published test users only (Test credentials panel on the SecureBank login page).
// Credentials come from <ROLE>_USERNAME and <ROLE>_PASSWORD in qa-project.env, e2e/.env or the
// environment. Never write a real password here.
const standard = env.requireCredentials('STANDARD');

export const USERS = {
  standard: {
    ...standard,
    displayName: 'Alex',
  },
  locked: {
    username: 'locked_user',
    password: 'bank_sauce',
  },
  // Published test user with an overdrawn checking account (doc/jira-sb-5-verification-2026-12-01-2357.md).
  overdraft: {
    username: 'overdraft_user',
    password: 'bank_sauce',
    displayName: 'Casey',
  },
} as const;

// Roles the framework's auth setup signs in once and saves (auth/auth.setup.ts). Must include
// `standard` when the app has sign-in. Leave it empty for an app without sign-in.
export const SESSION_USERS: Record<string, { username: string; password: string }> = {
  standard: USERS.standard,
};
