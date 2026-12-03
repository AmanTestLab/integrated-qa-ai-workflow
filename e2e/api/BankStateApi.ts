import { AppStateApi, APP_STATE_KEY } from './AppStateApi';

type Account = { id: string; name: string; balance: number; isOverdrawn?: boolean };
type Notification = { id: string; title: string; isRead: boolean };
type Transaction = { id: string; accountId: string; date: string; description: string; amount: number; type: string };
type Payee = { id: string; name: string; bankName: string; accountNumber: string };
type SendResult = { amount: number };
type BankState = {
  currentUsername?: string | null;
  users: Record<string, { profile: { firstName: string } }>;
  accounts: Record<string, Account[]>;
  notifications: Record<string, Notification[]>;
  transactions: Record<string, Transaction[]>;
  payees: Record<string, Payee[]>;
  lastSendResult: SendResult | null;
};
type BankStore = { state: BankState };

// Project file. SecureBank readers and writers on top of the framework's AppStateApi (fixture `appState`).
// Writers change only the current test context's browser-held state; reload the page to render it.
export class BankStateApi extends AppStateApi {
  // The signed-in user name, from the store's state.currentUsername field.
  async currentUsername(): Promise<string | null> {
    const store = (await this.snapshot()) as { state?: { currentUsername?: string | null } } | null;
    return store?.state?.currentUsername ?? null;
  }

  async accounts(username: string): Promise<Account[]> {
    return (await this.bankState()).accounts[username] ?? [];
  }

  // Sum of the user's account balances, rounded to cents.
  async combinedBalance(username: string): Promise<number> {
    const total = (await this.accounts(username)).reduce((sum, account) => sum + account.balance, 0);
    return Math.round(total * 100) / 100;
  }

  // One of the user's accounts, by its display name.
  async account(username: string, name: string): Promise<Account> {
    const found = (await this.accounts(username)).find((item) => item.name === name);
    if (!found) throw new Error(`Account ${name} not found for ${username}.`);
    return found;
  }

  // The user's transactions, newest first (the app adds new ones at the start).
  async transactions(username: string): Promise<Transaction[]> {
    return (await this.bankState()).transactions[username] ?? [];
  }

  async latestTransaction(username: string): Promise<Transaction> {
    const [latest] = await this.transactions(username);
    if (!latest) throw new Error(`No transactions for ${username}.`);
    return latest;
  }

  async payee(username: string, name: string): Promise<Payee> {
    const found = ((await this.bankState()).payees[username] ?? []).find((item) => item.name === name);
    if (!found) throw new Error(`Payee ${name} not found for ${username}.`);
    return found;
  }

  // The amount stored for the last completed send, or null before any send.
  async lastSendAmount(): Promise<number | null> {
    return (await this.bankState()).lastSendResult?.amount ?? null;
  }

  async unreadNotificationCount(username: string): Promise<number> {
    return ((await this.bankState()).notifications[username] ?? []).filter((item) => !item.isRead).length;
  }

  async notificationCount(username: string): Promise<number> {
    return ((await this.bankState()).notifications[username] ?? []).length;
  }

  // Transactions dated in the browser's current calendar month.
  transactionsThisMonthCount(username: string): Promise<number> {
    return this.page.evaluate(
      ({ key, user }) => {
        const store = JSON.parse(localStorage.getItem(key) ?? '{}') as BankStore;
        const now = new Date();
        const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        return (store.state.transactions[user] ?? []).filter((item) => item.date.startsWith(month)).length;
      },
      { key: APP_STATE_KEY, user: username },
    );
  }

  markAllNotificationsRead(username: string): Promise<void> {
    return this.page.evaluate(
      ({ key, user }) => {
        const store = JSON.parse(localStorage.getItem(key) ?? '{}') as BankStore;
        for (const item of store.state.notifications[user] ?? []) item.isRead = true;
        localStorage.setItem(key, JSON.stringify(store));
      },
      { key: APP_STATE_KEY, user: username },
    );
  }

  // Adds unread copies of the user's first notification until `total` are unread.
  setUnreadNotificationCount(username: string, total: number): Promise<void> {
    return this.page.evaluate(
      ({ key, user, wanted }) => {
        const store = JSON.parse(localStorage.getItem(key) ?? '{}') as BankStore;
        const list = store.state.notifications[user] ?? [];
        const unread = list.filter((item) => !item.isRead).length;
        const extra = Array.from({ length: Math.max(0, wanted - unread) }, (_, index) => ({
          ...list[0],
          id: `qa-unread-${index}`,
          title: `QA unread ${index}`,
          isRead: false,
        }));
        store.state.notifications[user] = [...extra, ...list];
        localStorage.setItem(key, JSON.stringify(store));
      },
      { key: APP_STATE_KEY, user: username, wanted: total },
    );
  }

  setFirstName(username: string, firstName: string): Promise<void> {
    return this.page.evaluate(
      ({ key, user, name }) => {
        const store = JSON.parse(localStorage.getItem(key) ?? '{}') as BankStore;
        store.state.users[user].profile.firstName = name;
        localStorage.setItem(key, JSON.stringify(store));
      },
      { key: APP_STATE_KEY, user: username, name: firstName },
    );
  }

  private async bankState(): Promise<BankState> {
    const store = (await this.snapshot()) as BankStore | null;
    if (!store?.state) throw new Error(`App state ${APP_STATE_KEY} is not seeded.`);
    return store.state;
  }
}
