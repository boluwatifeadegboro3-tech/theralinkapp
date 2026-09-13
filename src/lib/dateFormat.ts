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
  enUS, ar, de, es, fr, hi, id, it, ja, ko, nl, pt, ru, tr, zhCN,
} from 'date-fns/locale';
import i18n from 'i18next';

const LOCALE_MAP: Record<string, Locale> = {
  en: enUS, ar, de, es, fr, hi, id, it, ja, ko, nl, pt, ru, tr, zh: zhCN,
};

/** The date-fns Locale object matching the app's current i18n language. */
export function getCurrentDateFnsLocale(): Locale {
  const lng = i18n.language?.split('-')[0] ?? 'en';
  return LOCALE_MAP[lng] ?? enUS;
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
