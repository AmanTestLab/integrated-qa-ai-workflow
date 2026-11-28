import { env } from '../env/config';

// Credentials come from env/config (defaults are the public demo accounts).
// The other users are published on the SecureBank login page ("Test credentials" table).
export const USERS = {
  standard: env.users.standard,
  wrongPassword: { username: env.users.standard.username, password: 'wrong_pass' },
  locked: { username: 'locked_user', password: 'bank_sauce' },
  frozen: { username: 'frozen_user', password: 'bank_sauce' },
  overdraft: { username: 'overdraft_user', password: 'bank_sauce' },
} as const;
