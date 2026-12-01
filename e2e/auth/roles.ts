import path from 'path';

// Framework file (see ../../framework-manifest.txt).
// Session files written by auth.setup.ts, one per role in SESSION_USERS (testData/users.ts).
const AUTH_DIR = path.join(__dirname, '..', '.auth');

export function sessionFile(role: string): string {
  return path.join(AUTH_DIR, `${role}.json`);
}

// The standard role's session is the start state of the `ui` and `seed` projects.
// Use another role in a spec with test.use({ storageState: sessionFile('<role>') }).
export const STORAGE_STATE = {
  standard: sessionFile('standard'),
} as const;

// For tests that must start signed out: a context with no cookies and no localStorage.
export const EMPTY_STORAGE_STATE: { cookies: never[]; origins: never[] } = {
  cookies: [],
  origins: [],
};
