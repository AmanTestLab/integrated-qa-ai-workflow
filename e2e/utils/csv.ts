import { readFileSync } from 'node:fs';

// Project file. Reads a downloaded CSV into its non-empty lines (header first).
// Takes the path Playwright gives for a finished download.
export function readCsvLines(path: string | null): string[] {
  if (!path) throw new Error('The download has no file on disk.');
  return readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.length > 0);
}
