import type { TFunction } from 'i18next';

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

const CURRENCY_CODES = Object.keys(CURRENCY_SYMBOLS);

export function currencyOptions(t: TFunction): { code: string; label: string }[] {
  return CURRENCY_CODES.map((code) => ({
    code,
    label: t(`therapist:currencyOptions.${code}`, { symbol: CURRENCY_SYMBOLS[code] }),
  }));
}

export function getCurrencySymbol(currency?: string | null): string {
  if (!currency) return '£';
  return CURRENCY_SYMBOLS[currency] ?? currency;
}

export function formatRate(rate: number, currency?: string | null): string {
  return `${getCurrencySymbol(currency)}${rate}`;
}
