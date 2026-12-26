import { CURRENCY_SYMBOLS } from '@/lib/currencyUtils';

export function formatFee(amount: unknown, currency: unknown): string | null {
  if (typeof amount !== 'number') return null;
  const code = typeof currency === 'string' && currency ? currency : 'GBP';
  return `${CURRENCY_SYMBOLS[code] ?? `${code} `}${amount}`;
}
