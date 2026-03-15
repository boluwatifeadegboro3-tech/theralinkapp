export const CURRENCY_SYMBOLS: Record<string, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€',
  CAD: 'CA$',
  AUD: 'A$',
  CHF: 'Fr',
  SEK: 'kr',
  NOK: 'kr',
  DKK: 'kr',
};

export const CURRENCY_OPTIONS = [
  { code: 'GBP', label: 'GBP – £ British Pound' },
  { code: 'USD', label: 'USD – $ US Dollar' },
  { code: 'EUR', label: 'EUR – € Euro' },
  { code: 'CAD', label: 'CAD – CA$ Canadian Dollar' },
  { code: 'AUD', label: 'AUD – A$ Australian Dollar' },
  { code: 'CHF', label: 'CHF – Fr Swiss Franc' },
  { code: 'SEK', label: 'SEK – kr Swedish Krona' },
  { code: 'NOK', label: 'NOK – kr Norwegian Krone' },
  { code: 'DKK', label: 'DKK – kr Danish Krone' },
];

export function getCurrencySymbol(currency?: string | null): string {
  if (!currency) return '£';
  return CURRENCY_SYMBOLS[currency] ?? currency;
}

export function formatRate(rate: number, currency?: string | null): string {
  return `${getCurrencySymbol(currency)}${rate}`;
}
