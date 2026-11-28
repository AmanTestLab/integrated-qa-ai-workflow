import path from 'node:path';

// Storage-state files written by the auth setup project. Each browser test starts from one of them.
export const STORAGE_STATE = {
  standard: path.resolve(__dirname, '../.auth/standard.json'),
};

// Used by tests that must start signed out.
export const EMPTY_STORAGE_STATE = { cookies: [] as never[], origins: [] as never[] };
