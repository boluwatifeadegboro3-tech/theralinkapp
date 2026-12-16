import { describe, expect, it } from 'vitest';
import tools from '@/i18n/locales/en/tools.json';
import { buildCatalog, expandQuery, keywordSearch, resolveAiResults } from '@/lib/smartSearch';

const catalog = buildCatalog((tools as { allToolsHub: { sections: unknown } }).allToolsHub.sections);

describe('smart search catalog', () => {
  it('holds Moments, Library reads and exercises with real destinations', () => {
    const kinds = new Set(catalog.map((i) => i.kind));
    expect(kinds).toEqual(new Set(['moment', 'read', 'exercise']));
    expect(new Set(catalog.map((i) => i.key)).size).toBe(catalog.length);
    expect(catalog.find((i) => i.key === 'm:heartbreak')?.to).toBe('/moments/heartbreak');
    expect(catalog.every((i) => i.to.startsWith('/'))).toBe(true);
    expect(catalog.some((i) => i.key === 'e:assessment-history')).toBe(false);
    expect(catalog.some((i) => i.key === 'e:heartbreak-ease')).toBe(false);
  });
});

describe('keywordSearch', () => {
  it('maps everyday words to the right Moment', () => {
    expect(keywordSearch('my boyfriend dumped me', catalog)[0].key).toBe('m:heartbreak');
    expect(keywordSearch("I can't sleep", catalog)[0].key).toBe('m:cant-sleep');
    expect(keywordSearch('exam tomorrow', catalog)[0].key).toBe('m:exam-nerves');
  });

  it('returns nothing for empty or filler-only words', () => {
    expect(keywordSearch('', catalog)).toEqual([]);
    expect(keywordSearch('I am so', catalog)).toEqual([]);
  });

  it('expands synonyms', () => {
    expect(expandQuery('my ex texted')).toContain('heartbreak');
  });
});

describe('resolveAiResults', () => {
  it('keeps only known keys, once each, with a trimmed reason', () => {
    const out = resolveAiResults({ results: [
      { key: 'm:heartbreak', why: '  For  the ache after it ended. ' },
      { key: 'x:made-up', why: 'nope' },
      { key: 'm:heartbreak', why: 'again' },
      { key: 'm:message-my-ex' },
    ] }, catalog);
    expect(out?.map((r) => r.item.key)).toEqual(['m:heartbreak', 'm:message-my-ex']);
    expect(out?.[0].why).toBe('For the ache after it ended.');
  });

  it('returns null when nothing usable came back', () => {
    expect(resolveAiResults({}, catalog)).toBeNull();
    expect(resolveAiResults({ results: [{ key: 'nope' }] }, catalog)).toBeNull();
  });
});
