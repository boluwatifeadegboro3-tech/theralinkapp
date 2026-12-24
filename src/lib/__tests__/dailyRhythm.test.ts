import { describe, it, expect } from 'vitest';
import { activeDaysThisWeek, isReturningAfterGap, mirrorInsights } from '../dailyRhythm';

const now = new Date(2026, 10, 29, 12);
const daysAgo = (n: number) => { const d = new Date(now); d.setDate(d.getDate() - n); return d.toISOString(); };

describe('daily rhythm', () => {
  it('counts distinct active days in the last 7 days', () => {
    expect(activeDaysThisWeek([daysAgo(0), daysAgo(0), daysAgo(2), daysAgo(9)], now)).toBe(2);
  });
  it('welcomes back after 3 or more quiet days', () => {
    expect(isReturningAfterGap([daysAgo(3)], now)).toBe(true);
    expect(isReturningAfterGap([daysAgo(2)], now)).toBe(false);
    expect(isReturningAfterGap([], now)).toBe(false);
  });
});

describe('mirror insights', () => {
  it('says nothing with too little evidence', () => {
    expect(mirrorInsights([{ created_at: daysAgo(0), stress_int: 9 }], [{ action_title: 'Box breathing', found_helpful: true }])).toEqual([]);
  });
  it('names a practice only after it helped twice', () => {
    const r = mirrorInsights([], [{ action_title: 'Box breathing', found_helpful: true }, { action_title: 'Box breathing', found_helpful: true }]);
    expect(r.map((i) => i.id)).toEqual(['helps']);
  });
});

describe('mirror insight wording', () => {
  it('names a Moment as a Moment, never as the feeling itself', () => {
    const row = { action_title: 'Overthinking', action_source: 'moment', found_helpful: true };
    const [insight] = mirrorInsights([], [row, row]);
    expect(insight.text).toBe('This helped you: The Overthinking Moment');
  });
});
