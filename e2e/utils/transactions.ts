// Project file. Parsers for the transactions table: amounts such as "+$3,200.00" or "-$124.50", and dates such as "Jun 22, 2026".

// Signed number from a rendered amount. "+$3,200.00" -> 3200, "-$124.50" -> -124.5.
export function parseAmount(text: string): number {
  const sign = text.trim().startsWith('-') ? -1 : 1;
  const digits = text.replace(/[^0-9.]/g, '');
  return sign * Number(digits);
}

// Sortable time value of a rendered date such as "Jun 22, 2026".
export function parseDisplayDate(text: string): number {
  const value = Date.parse(text);
  if (Number.isNaN(value)) throw new Error(`Not a transaction date: ${text}`);
  return value;
}
