// Parses display money such as "$4,250.00", "+$3,200.00" or "-$18.75" into a number.
export function parseMoney(text: string): number {
  const match = text.match(/[+-]?\$[\d,]+(?:\.\d{2})?/);
  if (!match) throw new Error(`No money value in: "${text}"`);
  const magnitude = Number(match[0].replace(/[$,+-]/g, ''));
  return match[0].startsWith('-') ? -magnitude : magnitude;
}

export function formatMoney(value: number): string {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
