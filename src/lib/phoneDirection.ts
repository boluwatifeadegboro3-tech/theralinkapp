import i18n, { type PostProcessorModule } from 'i18next';

const RTL = /^(ar|fa|he|ur)\b/;

/**
 * A phone number: groups of digits split by spaces, or a number starting with
 * "+", or 9-8-8. Ranges ("60-90") and "5-4-3-2-1" are left alone.
 */
const PHONE = /\+\d[\d\s()-]{4,}\d|(?:\(|\b)\d{2,}\)?(?:[\s-]\d+)*\s\d{2,}(?:[\s-]\d+)*|\b9-8-8\b/g;
// A number starts at the beginning of a run of digits, and every later group
// starts with exactly one space or dash, so a long run of digits can only be
// read one way and the search stays fast.

/**
 * Right-to-left text shows the groups of a phone number in reverse, so
 * Samaritans' 116 123 would read 123 116. Invisible marks keep the order.
 */
export function keepPhoneOrder(text: string, language = i18n.language): string {
  return RTL.test(language ?? '') ? text.replace(PHONE, '\u2066$&\u2069') : text;
}

/** Applies it to every translated text (see src/i18n/index.ts). */
export const phoneOrder: PostProcessorModule = {
  type: 'postProcessor',
  name: 'phoneOrder',
  process: (value, _key, options, translator) => (typeof value === 'string' ? keepPhoneOrder(value, options?.lng ?? translator?.language) : value),
};
