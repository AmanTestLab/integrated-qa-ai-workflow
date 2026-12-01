import { AppStateApi } from './AppStateApi';

// Project file. SecureBank readers on top of the framework's AppStateApi (fixture `appState`).
export class BankStateApi extends AppStateApi {
  // The signed-in user name, from the store's state.currentUsername field.
  async currentUsername(): Promise<string | null> {
    const store = (await this.snapshot()) as { state?: { currentUsername?: string | null } } | null;
    return store?.state?.currentUsername ?? null;
  }
}
