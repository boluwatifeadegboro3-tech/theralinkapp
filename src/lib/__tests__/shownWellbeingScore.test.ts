import { describe, it, expect } from 'vitest';
import { shownWellbeingScore, MIN_SCORE_DAYS } from '@/lib/wellbeing';

const full = { emotional: 6, stress: 4, sleep: 6, functioning: 6, coping: 6 };
const row = (day: string, inputs: unknown = full) => ({ created_at: `${day}T10:00:00Z`, wellbeing_inputs: inputs });

describe('shownWellbeingScore', () => {
  it('stays hidden until there are enough separate days with all five ratings', () => {
    expect(MIN_SCORE_DAYS).toBe(3);
    expect(shownWellbeingScore([row('2026-11-01')])).toBeNull();
    // Several check-ins on one day still count as one day.
    expect(shownWellbeingScore([row('2026-11-01'), row('2026-11-01'), row('2026-11-02')])).toBeNull();
    // Incomplete ratings don't count towards the days.
    expect(shownWellbeingScore([row('2026-11-01'), row('2026-11-02'), row('2026-11-03', { emotional: 5 })])).toBeNull();
  });

  it('shows the score once three days have complete ratings', () => {
    expect(shownWellbeingScore([row('2026-11-01'), row('2026-11-02'), row('2026-11-03')])).toBe(60);
  });
});
