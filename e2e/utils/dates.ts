// Parses the app's display dates, such as "Jun 22, 2026" and "Nov 22, 2026".
export function parseDisplayDate(text: string): Date {
  const parsed = new Date(text.trim());
  if (Number.isNaN(parsed.getTime())) throw new Error(`Unparseable date: "${text}"`);
  return parsed;
}

// True when every date is on or before the previous one (newest first).
export function isNewestFirst(dates: Date[]): boolean {
  return dates.every((d, i) => i === 0 || d.getTime() <= dates[i - 1].getTime());
}
