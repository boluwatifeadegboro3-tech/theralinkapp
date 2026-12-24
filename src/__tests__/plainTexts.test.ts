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
});
