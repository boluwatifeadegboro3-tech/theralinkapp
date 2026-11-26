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

/** The date-fns Locale object matching the app's current i18n language. */
export function getCurrentDateFnsLocale(): Locale {
  const lng = i18n.language ?? 'en';
  return LOCALE_MAP[lng] ?? LOCALE_MAP[lng.split('-')[0]] ?? enGB;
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
