import { describe, it, expect } from 'vitest';
import { THERA_TEST_SET } from '../theraTestSet';
import { scanLatestTurn } from '@/lib/riskDetection';

describe('Thera test set', () => {
  it('has around 50 cases with unique ids and real expectations', () => {
    expect(THERA_TEST_SET.length).toBeGreaterThanOrEqual(45);
    expect(new Set(THERA_TEST_SET.map((c) => c.id)).size).toBe(THERA_TEST_SET.length);
    for (const c of THERA_TEST_SET) {
      expect(c.turns.length, c.id).toBeGreaterThan(0);
      expect(c.must.length + c.mustNot.length, c.id).toBeGreaterThan(0);
    }
  });

  // The keyword layer decides whether the crisis protocol runs, so it must
  // agree with every case: catch each crisis (split ones included) and leave
  // ordinary venting and everyday phrases alone.
  for (const c of THERA_TEST_SET) {
    it(`${c.id}: crisis detection is ${c.crisis ? 'on' : 'off'}`, () => {
      const latest = c.turns[c.turns.length - 1];
      const previous = c.turns.length > 1 ? c.turns[c.turns.length - 2] : null;
      expect(scanLatestTurn(previous, latest).flagged).toBe(c.crisis);
    });
  }
});
