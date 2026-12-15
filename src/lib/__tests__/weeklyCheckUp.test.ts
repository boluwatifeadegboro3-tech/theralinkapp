import { describe, it, expect } from 'vitest';
import { hardestArea, isCheckUpDue, previousScore } from '@/lib/weeklyCheckUp';

const full = { emotional: 6, stress: 4, sleep: 6, functioning: 6, coping: 6 };
const now = Date.parse('2026-12-15T12:00:00Z');
const at = (daysAgo: number, inputs: unknown = full) => ({ created_at: new Date(now - daysAgo * 86_400_000).toISOString(), wellbeing_inputs: inputs });

describe('weekly check-up', () => {
  it('is due when no complete ratings were saved in the last 7 days', () => {
    expect(isCheckUpDue([], now)).toBe(true);
    expect(isCheckUpDue([at(8)], now)).toBe(true);
    expect(isCheckUpDue([at(2, { emotional: 4 })], now)).toBe(true);
    expect(isCheckUpDue([at(2)], now)).toBe(false);
  });
  it('compares with the most recent earlier complete score', () => {
    expect(previousScore([at(14, { ...full, emotional: 2 }), at(7)], now)).toBe(60);
    expect(previousScore([], now)).toBeNull();
  });
  it('names the hardest area only when it is low, treating high stress as hard', () => {
    expect(hardestArea({ emotional: 7, stress: 9, sleep: 6, functioning: 7, coping: 7 })).toBe('stress');
    expect(hardestArea({ emotional: 8, stress: 2, sleep: 8, functioning: 8, coping: 8 })).toBeNull();
  });
});
