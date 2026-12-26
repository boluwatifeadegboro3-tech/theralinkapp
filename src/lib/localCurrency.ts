import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Best guess at the client's own currency, from the device time zone first
 * (it follows where someone actually is) and the language region second.
 * Only used to show an approximate price before payment. On the payment page
 * Stripe shows the exact price in the client's currency where it can; elsewhere
 * the card is charged in the therapist's currency and the bank converts it.
 */
const ZONE_CURRENCY: Record<string, string> = {
  'Africa/Lagos': 'NGN', 'Africa/Accra': 'GHS', 'Africa/Nairobi': 'KES', 'Africa/Johannesburg': 'ZAR',
  'Africa/Cairo': 'EGP', 'Africa/Casablanca': 'MAD', 'Africa/Kampala': 'UGX', 'Africa/Dar_es_Salaam': 'TZS',
  'Africa/Kigali': 'RWF', 'Africa/Addis_Ababa': 'ETB', 'Africa/Lusaka': 'ZMW', 'Africa/Harare': 'USD',
  'Europe/London': 'GBP', 'Europe/Dublin': 'EUR', 'Europe/Paris': 'EUR', 'Europe/Berlin': 'EUR', 'Europe/Madrid': 'EUR',
  'Europe/Rome': 'EUR', 'Europe/Amsterdam': 'EUR', 'Europe/Brussels': 'EUR', 'Europe/Lisbon': 'EUR', 'Europe/Vienna': 'EUR',
  'Europe/Helsinki': 'EUR', 'Europe/Athens': 'EUR', 'Europe/Zurich': 'CHF', 'Europe/Stockholm': 'SEK', 'Europe/Oslo': 'NOK',
  'Europe/Copenhagen': 'DKK', 'Europe/Warsaw': 'PLN', 'Europe/Prague': 'CZK', 'Europe/Budapest': 'HUF', 'Europe/Bucharest': 'RON',
  'Europe/Istanbul': 'TRY', 'Asia/Dubai': 'AED', 'Asia/Riyadh': 'SAR', 'Asia/Qatar': 'QAR', 'Asia/Kolkata': 'INR', 'Asia/Calcutta': 'INR',
  'Asia/Karachi': 'PKR', 'Asia/Singapore': 'SGD', 'Asia/Hong_Kong': 'HKD', 'Asia/Tokyo': 'JPY', 'Asia/Seoul': 'KRW',
  'Asia/Shanghai': 'CNY', 'Asia/Manila': 'PHP', 'Asia/Jakarta': 'IDR', 'Asia/Kuala_Lumpur': 'MYR', 'Asia/Bangkok': 'THB',
  'Australia/Sydney': 'AUD', 'Australia/Melbourne': 'AUD', 'Australia/Brisbane': 'AUD', 'Australia/Perth': 'AUD',
  'Pacific/Auckland': 'NZD', 'America/Toronto': 'CAD', 'America/Vancouver': 'CAD', 'America/Mexico_City': 'MXN',
  'America/Sao_Paulo': 'BRL', 'America/Argentina/Buenos_Aires': 'ARS', 'America/Bogota': 'COP', 'America/Santiago': 'CLP',
  'America/Lima': 'PEN', 'America/Jamaica': 'JMD',
};
const REGION_CURRENCY: Record<string, string> = {
  NG: 'NGN', GH: 'GHS', KE: 'KES', ZA: 'ZAR', EG: 'EGP', GB: 'GBP', IE: 'EUR', FR: 'EUR', DE: 'EUR', ES: 'EUR', IT: 'EUR',
  NL: 'EUR', BE: 'EUR', PT: 'EUR', AT: 'EUR', FI: 'EUR', GR: 'EUR', CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN',
  US: 'USD', CA: 'CAD', AU: 'AUD', NZ: 'NZD', IN: 'INR', PK: 'PKR', AE: 'AED', SA: 'SAR', SG: 'SGD', JP: 'JPY', BR: 'BRL', MX: 'MXN',
};

export function guessLocalCurrency(timeZone?: string, locale?: string): string | null {
  if (timeZone) {
    if (ZONE_CURRENCY[timeZone]) return ZONE_CURRENCY[timeZone];
    if (timeZone.startsWith('America/') && !locale?.match(/-(CA|MX|BR|AR|CO|CL|PE|JM)\b/i)) {
      // Most other America/* zones are in the United States.
      if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Kentucky|Boise)/.test(timeZone)) return 'USD';
    }
  }
  const region = locale?.split('-')[1]?.toUpperCase();
  return (region && REGION_CURRENCY[region]) || null;
}

export function deviceCurrency(): string | null {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const locale = typeof navigator !== 'undefined' ? navigator.language : undefined;
    return guessLocalCurrency(zone, locale);
  } catch {
    return null;
  }
}

/** Rounds an estimate so it never looks more exact than it is. */
export function formatApproxAmount(amount: number, currency: string): string {
  const digits = Math.floor(Math.log10(Math.max(amount, 1)));
  const step = digits >= 4 ? 10 ** (digits - 2) : digits >= 2 ? 1 : 0.5;
  const rounded = Math.round(amount / step) * step;
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: rounded % 1 === 0 ? 0 : 2 }).format(rounded);
  } catch {
    return `${rounded.toFixed(0)} ${currency}`;
  }
}

/**
 * "About ₦98,000" for a fee in another currency, or null when the client's
 * currency matches, is unknown, or rates can't be loaded (the page then just
 * shows the real price).
 */
export function useApproxLocalPrice(fee: { amount: number; currency: string } | null | undefined): string | null {
  const [text, setText] = useState<string | null>(null);
  const amount = fee?.amount;
  const base = fee?.currency?.toUpperCase();
  useEffect(() => {
    const to = deviceCurrency();
    if (!amount || !base || !to || to === base) return;
    let alive = true;
    void supabase.functions.invoke('fx-rates', { body: { base, to } }).then(({ data, error }) => {
      const rate = (data as { rate?: number } | null)?.rate;
      if (!alive || error || typeof rate !== 'number' || !(rate > 0)) return;
      setText(formatApproxAmount(amount * rate, to));
    }).catch(() => {});
    return () => { alive = false; };
  }, [amount, base]);
  return amount && base ? text : null;
}

/** The free rates service asks for this credit wherever its rates are shown. */
export const RATES_CREDIT_URL = 'https://www.exchangerate-api.com';
