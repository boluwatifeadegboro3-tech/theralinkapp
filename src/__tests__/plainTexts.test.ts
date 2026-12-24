import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { collectKeyedTexts, collectPlainTexts, flatKeys } from '@/test/plainTexts';

const LOCALES = 'src/i18n/locales';
const languages = readdirSync(LOCALES).filter((l) => !l.startsWith('en'));
const placeholders = (text: string) => (text.match(/\{\{\w+\}\}/g) ?? []).sort().join();
const texts = collectPlainTexts();

// Screens only the Theralink team opens, and parts no page shows any more.
const NOT_TRANSLATED = /FounderWeek|pages\/Founder|landing\/concept\/Concept|QuoteBand|HomeSideRail|EveningWindDownCard/;
const keyed = collectKeyedTexts((file) => NOT_TRANSLATED.test(file));

describe('every language has every text', () => {
  it('finds the Moments and the labels to check', () => {
    expect(texts.length).toBeGreaterThan(1300);
    expect(texts).toContain('When you feel <em>anxious</em>');
    expect(keyed.get('settings:list.yourCare')).toBe('Your care');
  });

  it.each(languages)('%s: Moments, Settings and other texts looked up by their English', (lang) => {
    const plain: Record<string, string> = JSON.parse(readFileSync(`${LOCALES}/${lang}/plain.json`, 'utf8'));
    expect(texts.filter((text) => !plain[text]?.trim())).toEqual([]);
    expect(texts.filter((text) => placeholders(text) !== placeholders(plain[text]))).toEqual([]);
    expect(texts.filter((text) => text.includes('<em>') && !/^[^<]*<em>[^<]+<\/em>[^<]*$/.test(plain[text]))).toEqual([]);
  });

  it.each(languages)('%s: labels, in the file each one is read from', (lang) => {
    const files = new Map<string, Set<string>>();
    const has = (ns: string, key: string) => {
      if (!files.has(ns)) files.set(ns, flatKeys(JSON.parse(readFileSync(`${LOCALES}/${lang}/${ns}.json`, 'utf8'))));
      const keys = files.get(ns)!;
      return ['', '_other', '_many', '_few', '_one'].some((form) => keys.has(key + form));
    };
    expect([...keyed.keys()].filter((id) => !has(...(id.split(':') as [string, string])))).toEqual([]);
  });

  // Addresses, pronouns and the names of trainings and degrees.
  const SAME_EVERYWHERE = /@|https?:|she\/her|EMDR|Master of Arts/;
  // A label can be in every file and still be a copy of the English.
  it.each(languages)('%s: no sentences left in English', (lang) => {
    const copied: string[] = [];
    const compare = (en: unknown, other: unknown, at: string) => {
      if (typeof en === 'string') {
        const words = en.replace(/\{\{.*?\}\}|<[^>]+>/g, '').match(/[a-z]{2,}/g) ?? [];
        if (en === other && words.length > 3 && !SAME_EVERYWHERE.test(en)) copied.push(at);
      } else if (en && other && typeof en === 'object' && typeof other === 'object') {
        for (const [key, value] of Object.entries(en)) compare(value, (other as Record<string, unknown>)[key], `${at}.${key}`);
      }
    };
    for (const file of readdirSync(`${LOCALES}/en`)) {
      if (/^(admin|moderator|plain)\.json$/.test(file)) continue;
      const read = (l: string) => JSON.parse(readFileSync(`${LOCALES}/${l}/${file}`, 'utf8'));
      compare(read('en'), read(lang), file);
    }
    expect(copied).toEqual([]);
  });
});
