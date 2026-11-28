import { test, expect } from '../../../fixtures';

// Request-level checks against the only server endpoint the UI calls: the session check.
// Runs in the "api" project, with no browser session.
test.describe('Session API', () => {
  test('API-019 [API] The session endpoint responds 200 with a JSON body', { tag: ['@api', '@smoke'] }, async ({ sessionApi }) => {
    const response = await sessionApi.getSession();
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
  });

  test('API-SESSION-002 [API] The session endpoint body parses as JSON', { tag: ['@api', '@feature'] }, async ({ sessionApi }) => {
    const response = await sessionApi.getSession();
    await expect(response.json()).resolves.toBeDefined();
  });
});
