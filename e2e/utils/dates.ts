// Project file. Calendar dates for the payment date field, in the browser's local time.
function pad(value: number): string {
  return String(value).padStart(2, '0');
}

// Today plus `days`, as YYYY-MM-DD (the format of a date input's value).
export function isoDateFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// A YYYY-MM-DD date the way the confirmation page shows it, for example "Dec 9, 2026".
export function longDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
