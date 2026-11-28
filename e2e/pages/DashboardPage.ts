import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base/BasePage';
import { DataTable } from './components/DataTable';

export type SummaryCard = 'Total Net Worth' | 'Net Change' | 'Income' | 'Expenses';

export class DashboardPage extends BasePage {
  readonly greeting: Locator;
  readonly recentTransactions: DataTable;

  constructor(page: Page) {
    super(page);
    this.greeting = page.getByRole('heading', { name: /Welcome back/ });
    this.recentTransactions = new DataTable(page);
  }

  // Reads the money value shown under a summary card label, e.g. "Total Net Worth" -> "$17,050.00".
  // Waits for the label first, so the read never happens before the cards render.
  async cardValue(card: SummaryCard): Promise<string> {
    await expect(this.page.getByText(card).first()).toBeVisible();
    const match = (await this.bodyText()).match(new RegExp(`${card}\\s+([+-]?\\$[\\d,]+\\.\\d{2})`));
    if (!match) throw new Error(`No value found for card "${card}"`);
    return match[1];
  }
}
