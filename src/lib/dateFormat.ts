import {
  format as dateFnsFormat,
  formatDistanceToNow as dateFnsFormatDistanceToNow,
  formatDistance as dateFnsFormatDistance,
  formatRelative as dateFnsFormatRelative,
  type FormatOptions,
  type FormatDistanceOptions,
  type FormatRelativeOptions,
  type Locale,
} from 'date-fns';
import {
  enGB, enUS, ar, de, es, fr, hi, id, it, ja, ko, nl, pt, ptBR, ru, tr, zhCN, th, pl, uk, vi, bn, zhTW, sv, nb, da, fi, el, faIR, ms, he, ta, te,
} from 'date-fns/locale';
import i18n from 'i18next';

// Keyed by the app's full locale code first (so regional variants like
// 'en-US' get their own date conventions), with base-language entries as
// the fallback for codes with no distinct regional variant yet.
//
// Note: date-fns's own unqualified `pt` export is the Portugal convention,
// not Brazil's — so our 'pt' locale (which carries Brazilian-flavoured
// copy) maps to `ptBR`, and the new 'pt-PT' locale maps to the plain `pt`.
const LOCALE_MAP: Record<string, Locale> = {
  en: enGB, 'en-US': enUS, ar, de, es, fr, hi, id, it, ja, ko, nl, pt: ptBR, 'pt-PT': pt, ru, tr, zh: zhCN, th, pl, uk, vi, bn, 'zh-TW': zhTW, sv, no: nb, da, fi, el, fa: faIR, ms, he, ta, te,
};

// date-fns has no translations for these app languages, so the day and month
// names and "2 days ago" come from the browser, where it knows the language.
const BROWSER_NAMED = ['sw', 'ur', 'yo', 'ig', 'ha', 'fil', 'ne'];
const browserNamed: Record<string, Locale> = {};
const RELATIVE_UNITS: Array<[RegExp, Intl.RelativeTimeFormatUnit]> = [
  [/Seconds$/, 'second'], [/Minutes?$/, 'minute'], [/Hours$/, 'hour'], [/Days$/, 'day'],
  [/Weeks$/, 'week'], [/Months$/, 'month'], [/Years$/, 'year'],
];

// Browsers know the day names in these two, but only write "-2 d" for this.
const OWN_RELATIVE: Record<string, { units: Partial<Record<Intl.RelativeTimeFormatUnit, string>>; past: string; future: string }> = {
  yo: {
    units: { second: 'ìṣẹ́jú-àáyá', minute: 'ìṣẹ́jú', hour: 'wákàtí', day: 'ọjọ́', week: 'ọ̀sẹ̀', month: 'oṣù', year: 'ọdún' },
    past: '{{time}} sẹ́yìn', future: 'láàrin {{time}}',
  },
  ig: {
    units: { second: 'sekọnd', minute: 'nkeji', hour: 'awa', day: 'ụbọchị', week: 'izu', month: 'ọnwa', year: 'afọ' },
    past: '{{time}} gara aga', future: "n'ime {{time}}",
  },
};

function browserNamedLocale(code: string): Locale {
  if (browserNamed[code]) return browserNamed[code];
  if (!Intl.DateTimeFormat.supportedLocalesOf(code).length) return enGB;
  // Ordinary digits, to match the numbers around them on screen.
  const tag = `${code}-u-nu-latn`;
  const name = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(tag, { ...options, timeZone: 'UTC' }).format(date);
  const size = (width?: string) => (width === 'wide' ? 'long' : width === 'narrow' ? 'narrow' : 'short');
  return (browserNamed[code] = {
    ...enGB,
    code,
    localize: {
      ...enGB.localize,
      ordinalNumber: (n) => String(n),
      // 1 January 2023 was a Sunday, which is day 0 in date-fns.
      day: (day, options) => name(new Date(Date.UTC(2023, 0, 1 + day)), { weekday: size(options?.width) }),
      month: (month, options) => name(new Date(Date.UTC(2023, month, 1)), { month: size(options?.width) }),
    },
    formatDistance: (token, count, options) => {
      const unit = RELATIVE_UNITS.find(([ending]) => ending.test(token))?.[1];
      if (!unit) return enGB.formatDistance(token, count, options);
      const amount = /^(lessThanXM|half)/.test(token) ? 1 : count;
      const own = OWN_RELATIVE[code];
      if (own) {
        const time = `${own.units[unit]} ${amount}`;
        if (!options?.addSuffix) return time;
        return ((options.comparison ?? 0) > 0 ? own.future : own.past).replace('{{time}}', time);
      }
      if (options?.addSuffix) {
        const signed = (options.comparison ?? 0) > 0 ? amount : -amount;
        return new Intl.RelativeTimeFormat(tag).format(signed, unit);
      }
      return new Intl.NumberFormat(tag, { style: 'unit', unit, unitDisplay: 'long' }).format(amount);
    },
  });
}

/** The date-fns Locale object matching the app's current i18n language. */
export function getCurrentDateFnsLocale(): Locale {
  const lng = i18n.language ?? 'en';
  if (BROWSER_NAMED.includes(lng)) return browserNamedLocale(lng);
  return LOCALE_MAP[lng] ?? LOCALE_MAP[lng.split('-')[0]] ?? enGB;
}

/**
 * The language to give toLocaleDateString() and friends, so dates match the
 * language chosen in the app and not the one the phone is set to. In English
 * the phone decides, as it knows the person's own date order. One calendar and
 * ordinary digits throughout, to match format() above.
 */
export function dateLanguage(): string | undefined {
  const lng = i18n.language ?? 'en';
  if (lng === 'en') return undefined;
  if (lng === 'en-US') return lng;
  const tag = lng === 'no' ? 'nb' : lng === 'pt' ? 'pt-BR' : lng;
  return `${tag}-u-ca-gregory-nu-latn`;
}

/**
 * Drop-in replacements for date-fns' format()/formatDistanceToNow()/
 * formatDistance()/formatRelative() that default `locale` to the app's
 * current language instead of always rendering in English. An explicit
 * `options.locale` still wins, so call sites that genuinely need a fixed
 * locale (rare) are unaffected.
 */
export function format(date: Date | number, formatStr: string, options?: FormatOptions): string {
  return dateFnsFormat(date, formatStr, { locale: getCurrentDateFnsLocale(), ...options });
}

export function formatDistanceToNow(date: Date | number, options?: FormatDistanceOptions): string {
  return dateFnsFormatDistanceToNow(date, { locale: getCurrentDateFnsLocale(), ...options });
}

export function formatDistance(
  laterDate: Date | number,
  earlierDate: Date | number,
  options?: FormatDistanceOptions,
): string {
  return dateFnsFormatDistance(laterDate, earlierDate, { locale: getCurrentDateFnsLocale(), ...options });
}

export function formatRelative(
  date: Date | number,
  baseDate: Date | number,
  options?: FormatRelativeOptions,
): string {
  return dateFnsFormatRelative(date, baseDate, { locale: getCurrentDateFnsLocale(), ...options });
}
