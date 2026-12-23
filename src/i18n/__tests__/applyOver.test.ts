import { describe, expect, it } from 'vitest';
import en from '../resources/en';
import enUS from '../resources/en-US';
import { applyOver, differences, type TextTree } from '../applyOver';

describe('US English as differences from English', () => {
  it('rebuilds every US text exactly', () => {
    for (const [ns, full] of Object.entries(enUS as Record<string, TextTree>)) {
      const base = (en as Record<string, TextTree>)[ns];
      const rebuilt = applyOver(base, differences(base, full) as TextTree | undefined);
      expect(rebuilt, ns).toMatchObject(full);
    }
  });

  it('is a small fraction of the full language', () => {
    expect(JSON.stringify(differences(en, enUS)).length).toBeLessThan(JSON.stringify(enUS).length / 10);
  });

  it('replaces lists whole and leaves the original alone', () => {
    const base = { a: { b: 'x', list: [1, 2] } };
    expect(applyOver(base, { a: { list: [3] } })).toEqual({ a: { b: 'x', list: [3] } });
    expect(base.a.list).toEqual([1, 2]);
  });
});
