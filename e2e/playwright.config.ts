import { defineConfig, devices } from '@playwright/test';
import { env } from './env/config';
import { STORAGE_STATE } from './auth/roles';

// Projects:
//   setup  - signs in once and saves the session (auth/auth.setup.ts)
//   ui     - browser tests, start from the saved session
//   api    - request-level tests, no browser session
//   seed   - one setup-only test (seed/seed.spec.ts) that the Playwright test agents run to open
//            the app from the saved session. It holds no scenario and asserts nothing.
// Project settings (base URL, viewport, users) come from ../qa-project.env through env/config.ts.
// Tests run one at a time: the app's state is per browser context, and the reporters expect
// a stable order in CI.
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 5,
  retries: env.isCi ? 1 : 0,
  forbidOnly: env.isCi,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    // Raw results for the Allure 3 report (allurerc.mjs). Build it with `npm run allure:generate`.
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        suiteTitle: true,
        environmentInfo: { environment: env.name, baseUrl: env.baseUrl, node: process.version },
      },
    ],
  ],
  use: {
    baseURL: env.baseUrl,
    viewport: env.viewport,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testDir: './auth', testMatch: /auth\.setup\.ts/ },
    {
      name: 'ui',
      testMatch: /features\/(?!api\/).*\.spec\.ts/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], viewport: env.viewport, storageState: STORAGE_STATE.standard },
    },
    {
      name: 'api',
      testMatch: /features\/api\/.*\.spec\.ts/,
      use: { baseURL: env.origin },
    },
    {
      name: 'seed',
      testDir: './seed',
      testMatch: /seed\.spec\.ts/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], viewport: env.viewport, storageState: STORAGE_STATE.standard },
    },
  ],
});
