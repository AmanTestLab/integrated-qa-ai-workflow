// Project file. Formats a date the way SecureBank shows it on confirmation pages, for example "Dec 3, 2026".
const DISPLAY_DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export function formatDisplayDate(date: Date): string {
  return DISPLAY_DATE.format(date);
}
