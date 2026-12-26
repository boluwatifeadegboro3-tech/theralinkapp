import type { TFunction } from 'i18next';
import { SESSION_FEE_CURRENCIES } from '@/lib/sessionFee';

// A handful of majors kept as a safety net for an environment where
// Intl.supportedValuesOf is unavailable (older browsers/runtimes) — the
// primary source of truth below is the runtime's own ISO 4217 table.
const FALLBACK_CODES = [
  'GBP', 'USD', 'EUR', 'CAD', 'AUD', 'NGN', 'ZAR', 'AED', 'CHF', 'SEK', 'NOK', 'DKK',
  'INR', 'JPY', 'CNY', 'KRW', 'TRY', 'BRL', 'MXN', 'PHP', 'THB', 'VND', 'IDR', 'NZD',
];

function supportedCurrencyCodes(): string[] {
  try {
    // Available in all modern browsers this app already targets; falls
    // back gracefully everywhere else.
    const fn = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf;
    const codes = typeof fn === 'function' ? fn('currency') : null;
    return codes && codes.length ? codes : FALLBACK_CODES;
  } catch {
    return FALLBACK_CODES;
  }
}

export const CURRENCY_CODES: string[] = supportedCurrencyCodes();

// Curated symbols only for currencies where a real symbol reads better than
// the bare code — every other code falls back to itself via
// getCurrencySymbol below, which already handled this gracefully.
export const CURRENCY_SYMBOLS: Record<string, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€',
  CAD: 'CA$',
  AUD: 'A$',
  NZD: 'NZ$',
  CHF: 'Fr',
  SEK: 'kr',
  NOK: 'kr',
  DKK: 'kr',
  NGN: '₦',
  ZAR: 'R',
  INR: '₹',
  JPY: '¥',
  CNY: '¥',
  KRW: '₩',
  TRY: '₺',
  BRL: 'R$',
  MXN: 'MX$',
  PHP: '₱',
  THB: '฿',
  VND: '₫',
  IDR: 'Rp',
};

export function currencyOptions(t: TFunction): { code: string; label: string }[] {
  return CURRENCY_CODES.map((code) => {
    const symbol = CURRENCY_SYMBOLS[code] ?? code;
    const label = t(`therapist:currencyOptions.${code}`, {
      symbol,
      defaultValue: symbol !== code ? `${code} (${symbol})` : code,
    });
    return { code, label };
  });
}

export function getCurrencySymbol(currency?: string | null): string {
  if (!currency) return '£';
  return CURRENCY_SYMBOLS[currency] ?? currency;
}

export function formatRate(rate: number, currency?: string | null): string {
  return `${getCurrencySymbol(currency)}${rate}`;
}

// A compact region → currency lookup, used only to seed a sensible initial
// default on a fresh onboarding form (which collects no country/region
// field of its own) — not exhaustive, falls back to GBP when the browser's
// locale can't be resolved or its region isn't in this table. Always fully
// overridable via the currency picker itself.
const REGION_CURRENCY: Record<string, string> = {
  GB: 'GBP', IE: 'EUR', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', PT: 'EUR', NL: 'EUR',
  BE: 'EUR', AT: 'EUR', FI: 'EUR', GR: 'EUR',
  US: 'USD', CA: 'CAD', AU: 'AUD', NZ: 'NZD',
  NG: 'NGN', ZA: 'ZAR', KE: 'KES', GH: 'GHS', EG: 'EGP',
  IN: 'INR', PK: 'PKR', PH: 'PHP', ID: 'IDR', MY: 'MYR', SG: 'SGD', TH: 'THB', VN: 'VND',
  JP: 'JPY', KR: 'KRW', CN: 'CNY', HK: 'HKD',
  AE: 'AED', SA: 'SAR', QA: 'QAR', KW: 'KWD', IL: 'ILS', TR: 'TRY',
  BR: 'BRL', MX: 'MXN', AR: 'ARS', CL: 'CLP', CO: 'COP',
  RU: 'RUB', UA: 'UAH', PL: 'PLN', CZ: 'CZK', CH: 'CHF',
};

export function detectDefaultCurrency(): string {
  try {
    const locale = Intl.NumberFormat().resolvedOptions().locale
      || (typeof navigator !== 'undefined' ? navigator.language : '');
    const region = locale?.split('-')[1]?.toUpperCase();
    if (region && REGION_CURRENCY[region]) return REGION_CURRENCY[region];
  } catch {
    // Intl/navigator unavailable — fall through to the default below.
  }
  return 'GBP';
}

/** The currencies a session fee can be charged in, always including the one already saved. */
export function feeCurrencyOptions(t: TFunction, current: string): { code: string; label: string }[] {
  return [...new Set([...SESSION_FEE_CURRENCIES, current.toLowerCase()])].map((code) => {
    const upper = code.toUpperCase();
    const symbol = CURRENCY_SYMBOLS[upper];
    return { code, label: t(`therapist:currencyOptions.${upper}`, { symbol: symbol ?? upper, defaultValue: symbol ? `${upper} (${symbol})` : upper }) };
  });
}
