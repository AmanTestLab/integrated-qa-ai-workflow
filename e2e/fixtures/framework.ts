import { test as base, expect } from '@playwright/test';
import { AppStateApi } from '../api/AppStateApi';

// Framework file (see ../../framework-manifest.txt). Fixtures every project gets.
// Project fixtures (page objects, API clients) are added in fixtures/index.ts, which extends this
// `test`. A project may replace `appState` there with a subclass of AppStateApi.
export type FrameworkFixtures = {
  appState: AppStateApi;
};

export const test = base.extend<FrameworkFixtures>({
  appState: async ({ page }, use) => {
    await use(new AppStateApi(page));
  },
});

export { expect };
