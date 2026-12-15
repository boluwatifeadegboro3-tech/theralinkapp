import { describe, it, expect } from 'vitest';
import { shownWellbeingScore, MIN_SCORE_DAYS } from '@/lib/wellbeing';

const full = { emotional: 6, stress: 4, sleep: 6, functioning: 6, coping: 6 };
const row = (day: string, inputs: unknown = full) => ({ created_at: `${day}T10:00:00Z`, wellbeing_inputs: inputs });

describe('shownWellbeingScore', () => {
  it('stays hidden until there is a complete set of all five ratings', () => {
    expect(MIN_SCORE_DAYS).toBe(1);
    expect(shownWellbeingScore([])).toBeNull();
    // Incomplete ratings never produce a score.
    expect(shownWellbeingScore([row('2026-11-01', { emotional: 5 })])).toBeNull();
  });

  it('shows the score once one weekly check-up has all five ratings', () => {
    expect(shownWellbeingScore([row('2026-11-01')])).toBe(60);
    expect(shownWellbeingScore([row('2026-11-01'), row('2026-11-08', { emotional: 5 })])).toBe(60);
  });
});
