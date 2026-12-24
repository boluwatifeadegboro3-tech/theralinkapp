import type { TFunction } from 'i18next';
import i18n from 'i18next';
import { dateLanguage } from '@/lib/dateFormat';
import type { Say } from '@/i18n/plain';

/**
 * The PDF maker's built-in fonts only hold Western European letters; anything
 * else prints as broken symbols. A PDF is written in the person's language only
 * when that language can be printed whole, and otherwise all in English, so a
 * document never mixes the two.
 */
const PRINTED_LANGUAGES = ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'sv', 'no', 'da', 'fi', 'id', 'ms', 'sw', 'fil'];
export const pdfInOwnLanguage = (language = i18n.language) => PRINTED_LANGUAGES.includes((language || 'en').split('-')[0]);

export const pdfSay = (say: Say, inEnglish: Say): Say => (pdfInOwnLanguage() ? say : inEnglish);

export const pdfT = (t: TFunction): TFunction => (pdfInOwnLanguage() ? t : i18n.getFixedT('en') as unknown as TFunction);

/** For dates and numbers printed in a PDF. */
export const pdfDateLanguage = () => (pdfInOwnLanguage() ? dateLanguage() : 'en-GB');
