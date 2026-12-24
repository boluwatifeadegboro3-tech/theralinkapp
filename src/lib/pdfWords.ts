import type { TFunction } from 'i18next';
import type { Say } from '@/i18n/plain';

/**
 * The PDF maker's built-in fonts only hold Western European letters. Anything
 * else would print as broken symbols, so those texts stay in English.
 */
const PRINTABLE = /^[\n\r\t\u0020-\u007e\u00a0-\u00ff\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u0192\u02c6\u02dc\u2013\u2014\u2018-\u201a\u201c-\u201e\u2020-\u2022\u2026\u2030\u2039\u203a\u20ac\u2122]*$/;
export const pdfCanPrint = (text: string) => PRINTABLE.test(text);

export const pdfSay = (say: Say, inEnglish: Say): Say => (english, values) => {
  const text = say(english, values);
  return pdfCanPrint(text) ? text : inEnglish(english, values);
};

export function pdfT(t: TFunction): TFunction {
  return ((key: string, options?: Record<string, unknown>) => {
    const text = t(key, options as never) as unknown as string;
    return pdfCanPrint(text) ? text : t(key, { ...options, lng: 'en' } as never);
  }) as unknown as TFunction;
}
