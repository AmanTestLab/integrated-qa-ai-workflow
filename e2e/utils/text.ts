// Normalizes whitespace in text read from the page.
export function squash(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}
