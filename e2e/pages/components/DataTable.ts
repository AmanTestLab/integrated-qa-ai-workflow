import type { Locator, Page } from '@playwright/test';

// Reads the first table on the page as rows of cell text.
export class DataTable {
  readonly rows: Locator;

  constructor(page: Page) {
    this.rows = page.getByRole('table').first().locator('tbody tr');
  }

  async rowTexts(): Promise<string[]> {
    return this.rows.allInnerTexts();
  }

  rowContaining(text: string): Locator {
    return this.rows.filter({ hasText: text }).first();
  }
}
