import type { Page } from '@playwright/test';

// True when an injected payload executed in the page. Used by security checks instead of dialogs.
export async function payloadExecuted(page: Page): Promise<boolean> {
  return page.evaluate(() => (window as unknown as { __xss?: unknown }).__xss !== undefined);
}
