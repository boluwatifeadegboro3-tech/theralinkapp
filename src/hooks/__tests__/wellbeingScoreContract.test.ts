import { describe, it, expect } from 'vitest';
import { wellbeingScoreFor as client } from '@/hooks/useProgressStory';
import { wellbeingScoreFor as server } from '../../../supabase/functions/generate-weekly-recap/wellbeingScore';
const ratings = { emotional: 8, stress: 4, sleep: 7, functioning: 6, coping: 5 };
describe('one wellbeing calculation across client and weekly report', () => {
  it('uses the weighted result 67 for the same complete check-in', () => {
    const rows = [{ wellbeing_inputs: ratings, created_at: '2026-11-27T12:00:00Z' }];
    expect(client(rows)).toBe(67); expect(server(rows)).toBe(67);
  });
  it('keeps incomplete reports unavailable on both paths', () => {
    const rows = [{ wellbeing_inputs: { emotional: 8, stress: 4 } }];
    expect(client(rows)).toBeNull(); expect(server(rows)).toBeNull();
  });
  it('does not turn legacy AI-inferred scores into self-reports', () => {
    const rows = [{ created_at: '2026-11-27T12:00:00Z', mood_int: 10 }];
    expect(client(rows)).toBeNull(); expect(server(rows)).toBeNull();
  });
});
