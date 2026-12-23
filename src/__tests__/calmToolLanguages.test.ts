import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Tree = { [key: string]: string | string[] | Tree };
const paths = (tree: Tree, prefix = ''): string[] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'object' && !Array.isArray(value) ? paths(value, `${prefix}${key}.`) : [`${prefix}${key}`]);
const read = (lang: string): Tree => JSON.parse(readFileSync(`src/i18n/locales/${lang}/emergency.json`, 'utf8')).sequencePage;

// Someone opening the calm-down tool may be panicking: no half-English screens.
describe('the calm-down tool is fully worded in every language', () => {
  const english = paths(read('en'));
  for (const lang of readdirSync('src/i18n/locales').filter((l) => !l.startsWith('en'))) {
    it(lang, () => {
      const have = new Set(paths(read(lang)));
      expect(english.filter((key) => !have.has(key))).toEqual([]);
    });
  }
});
