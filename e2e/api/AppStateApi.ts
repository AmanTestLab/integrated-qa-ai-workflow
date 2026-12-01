import { type Page } from '@playwright/test';
import { env } from '../env/config';

// localStorage key that holds the app's own data (CLIENT_STATE_KEY in qa-project.env).
export const APP_STATE_KEY = env.clientStateKey;

// Framework file (see ../../framework-manifest.txt).
// Reads the app's client-side store and browser storage. For apps that keep their data in
// localStorage, these reads replace API calls for client-side rules. App-specific readers belong
// in a project subclass (for example api/BankStateApi.ts), wired in fixtures/index.ts.
export class AppStateApi {
  constructor(protected readonly page: Page) {}

  isSeeded(): Promise<boolean> {
    this.requireKey();
    return this.page.evaluate((key) => localStorage.getItem(key) !== null, APP_STATE_KEY);
  }

  // The parsed app store, or null when the app has not seeded it yet.
  snapshot(): Promise<unknown> {
    this.requireKey();
    return this.page.evaluate((key) => {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as unknown) : null;
    }, APP_STATE_KEY);
  }

  localStorageKeys(): Promise<string[]> {
    return this.page.evaluate(() => Object.keys(localStorage).sort());
  }

  // Paths in localStorage and sessionStorage (JSON parsed) whose string value contains `secret`.
  // Returns paths only, never values.
  storagePathsContaining(secret: string): Promise<string[]> {
    return this.page.evaluate((needle) => {
      const hits: string[] = [];
      const walk = (value: unknown, path: string): void => {
        if (typeof value === 'string') {
          if (value.includes(needle)) hits.push(path);
        } else if (value && typeof value === 'object') {
          for (const [key, child] of Object.entries(value as Record<string, unknown>)) walk(child, `${path}.${key}`);
        }
      };
      const scan = (storage: Storage, name: string): void => {
        for (let index = 0; index < storage.length; index += 1) {
          const key = storage.key(index);
          if (key === null) continue;
          const raw = storage.getItem(key) ?? '';
          let parsed: unknown = raw;
          try {
            parsed = JSON.parse(raw);
          } catch {
            parsed = raw;
          }
          walk(parsed, `${name}[${key}]`);
        }
      };
      scan(localStorage, 'localStorage');
      scan(sessionStorage, 'sessionStorage');
      return hits.sort();
    }, secret);
  }

  async cookiesContain(secret: string): Promise<boolean> {
    const cookies = await this.page.context().cookies();
    return cookies.some((cookie) => cookie.value.includes(secret) || decodeURIComponent(cookie.value).includes(secret));
  }

  private requireKey(): void {
    if (!APP_STATE_KEY) throw new Error('CLIENT_STATE_KEY is not set in qa-project.env; this app has no client-side store.');
  }
}
