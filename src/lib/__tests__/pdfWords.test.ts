import i18n from 'i18next';
import { afterEach, expect, it } from 'vitest';
import { pdfDateLanguage, pdfInOwnLanguage, pdfSay } from '../pdfWords';

const before = i18n.language;
afterEach(() => { i18n.language = before; });
const own = () => 'own';
const english = () => 'english';

it('writes a PDF in a language its fonts can print', () => {
  for (const language of ['en', 'en-US', 'fr', 'pt-PT', 'sv']) {
    i18n.language = language;
    expect(pdfInOwnLanguage()).toBe(true);
    expect(pdfSay(own, english)('x')).toBe('own');
  }
});

it('writes the whole PDF, dates included, in English otherwise', () => {
  for (const language of ['ar', 'hi', 'zh-TW', 'pl', 'yo']) {
    i18n.language = language;
    expect(pdfSay(own, english)('x')).toBe('english');
    expect(pdfDateLanguage()).toBe('en-GB');
  }
});
