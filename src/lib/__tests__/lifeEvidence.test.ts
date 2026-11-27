import { describe, expect, it } from 'vitest';
import { fromOwnWords, lifeReady, summaryReady } from '../lifeEvidence';
import type { RealLifeItem } from '@/hooks/useRealLifeInsights';

const item = (over: Partial<RealLifeItem>): RealLifeItem => ({ label: 'Work deadlines', sentence: 's', mentions: 2, dates: ['2026-11-01', '2026-11-03'], kind: 'life', ...over });

describe('lifeEvidence', () => {
  it('keeps something the person mentioned on two different days', () => {
    expect(fromOwnWords([item({})])).toHaveLength(1);
  });
  it('drops something mentioned only once, or twice on the same day', () => {
    expect(fromOwnWords([item({ dates: ['2026-11-01'] }), item({ dates: ['2026-11-01T08:00', '2026-11-01T20:00'] })])).toHaveLength(0);
  });
  it('drops things that only come from app activity', () => {
    expect(fromOwnWords([item({ kind: 'theralink' })])).toHaveLength(0);
  });
  it('needs three qualifying observations before Your life shows', () => {
    expect(lifeReady([[item({}), item({ label: 'b' })]])).toBe(false);
    expect(lifeReady([[item({}), item({ label: 'b' })], [item({ label: 'c' })]])).toBe(true);
  });
  it('needs five days with a mood before the summary shows', () => {
    expect(summaryReady([{ value: 5 }, { value: 6 }, { value: 4 }, { value: null }, { value: 7 }])).toBe(false);
    expect(summaryReady([{ value: 5 }, { value: 6 }, { value: 4 }, { value: 3 }, { value: 7 }])).toBe(true);
  });
});
