// Project file. Formats an amount the way the SecureBank dashboard shows a balance, for example 17050 -> "$17,050.00".
const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatBalance(amount: number): string {
  return USD.format(amount);
}
