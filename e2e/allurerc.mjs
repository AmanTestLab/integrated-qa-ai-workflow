// Allure 3 report configuration. Results come from the allure-playwright reporter
// (playwright.config.ts) in allure-results/. History is kept in allure-history/ so the
// report shows trends and flaky tests across local runs.
import { defineConfig } from 'allure';
import { config as loadEnvFile } from 'dotenv';

// Report name from PROJECT_NAME in ../qa-project.env (e2e/.env or the environment can override it).
loadEnvFile({ path: '.env', quiet: true });
loadEnvFile({ path: '../qa-project.env', quiet: true });
const reportName = `${process.env.PROJECT_NAME || 'App'} E2E`;

export default defineConfig({
  name: reportName,
  output: './allure-report',
  historyPath: './allure-history/history.jsonl',
  historyLimit: 20,
  plugins: {
    awesome: {
      options: {
        reportName,
        reportLanguage: 'en',
        singleFile: false,
        groupBy: ['parentSuite', 'suite', 'subSuite'],
      },
    },
  },
});
