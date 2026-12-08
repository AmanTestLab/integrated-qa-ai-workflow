// Project file. Today's date in the browser's local time zone, in the formats SecureBank uses.

// "Dec 8, 2026", as the Send Money confirmation shows it.
export function shortDisplayDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// "2026-12-08", as transactions are stored.
export function isoLocalDate(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
