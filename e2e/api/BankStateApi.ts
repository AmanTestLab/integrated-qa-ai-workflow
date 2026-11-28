import type { Page } from '@playwright/test';

// The bank's data lives in the browser under this key (client-side store, see exploration notes).
export const BANK_STORE_KEY = 'bank-app-v4';

interface BankStore {
  state: {
    currentUsername: string;
    accounts: Record<string, Array<{ name: string; balance: number; accountNumber: string }>>;
  };
}

// Reads the bank store directly. Assertions use it to check balances without scraping the UI.
export class BankStateApi {
  constructor(private readonly page: Page) {}

  async read(): Promise<BankStore> {
    const raw = await this.page.evaluate((key) => localStorage.getItem(key), BANK_STORE_KEY);
    if (!raw) throw new Error(`No bank state under localStorage["${BANK_STORE_KEY}"]`);
    return JSON.parse(raw) as BankStore;
  }

  async balances(username: string): Promise<Record<string, number>> {
    const store = await this.read();
    const accounts = store.state.accounts[username] ?? [];
    return Object.fromEntries(accounts.map((a) => [a.name, a.balance]));
  }
}
