import { describe, it, expect } from 'vitest';
import { buildTherapistPatternSummary } from '../patternAnalysis';

const NOW = new Date('2026-11-15T12:00:00Z');
const ci = (daysAgo: number, mood: number, stress: number, tags: string[] = []) => ({
  mood_int: mood, stress_int: stress, feeling_tags: tags,
  created_at: new Date(NOW.getTime() - daysAgo * 86_400_000).toISOString(),
});

describe('buildTherapistPatternSummary', () => {
  it('reports a mood drop only when this week is 1+ point below the weeks before', () => {
    const rows = [ci(1, 3, 8), ci(2, 4, 8), ci(3, 3, 7), ci(10, 6, 3), ci(12, 7, 2), ci(14, 6, 3)];
    const s = buildTherapistPatternSummary(rows, NOW);
    expect(s.moodTrend).toEqual({ recentAvg: 3.3, priorAvg: 6.3, direction: 'down' });
  });

  it('counts stress 7+ and mood 3 or lower out of all scored check-ins', () => {
    const rows = [ci(1, 3, 8), ci(2, 2, 9), ci(3, 6, 4), ci(4, 7, 2), ci(5, 5, 7)];
    const s = buildTherapistPatternSummary(rows, NOW);
    expect(s.highStress).toEqual({ count: 3, of: 5 });
    expect(s.lowMood).toEqual({ count: 2, of: 5 });
  });

  it('needs fewer than 3 check-ins on either side to show no trend at all', () => {
    const rows = [ci(1, 3, 8), ci(2, 4, 8), ci(10, 7, 2), ci(12, 7, 2), ci(14, 7, 2)];
    expect(buildTherapistPatternSummary(rows, NOW).moodTrend).toBeNull();
  });

  it('lists a stress trigger only when a feeling appears on 2+ high-stress check-ins', () => {
    const rows = [ci(1, 3, 8, ['work']), ci(2, 4, 9, ['work']), ci(3, 6, 8, ['family']), ci(4, 7, 2), ci(5, 6, 3)];
    const s = buildTherapistPatternSummary(rows, NOW);
    expect(s.stressTriggers).toEqual([{ tag: 'work', count: 2, highStressTotal: 3 }]);
  });
});
