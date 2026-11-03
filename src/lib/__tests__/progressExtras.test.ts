import { describe, it, expect } from 'vitest';
import { assessmentTrends, sleepMoodLink, bounceBack, actionEfficacy } from '../progressExtras';

describe('progressExtras', () => {
  it('PHQ-9 dropping counts as improvement, WHO-5 rising counts as improvement', () => {
    const t = assessmentTrends([
      { assessment_type: 'phq9', total_score: 15, severity: 'moderately_severe', created_at: '2026-09-01' },
      { assessment_type: 'phq9', total_score: 7, severity: 'mild', created_at: '2026-10-01' },
      { assessment_type: 'who5', total_score: 8, severity: 'mild', created_at: '2026-09-01' },
      { assessment_type: 'who5', total_score: 14, severity: 'mild', created_at: '2026-10-01' },
    ]);
    expect(t.find((x) => x.type === 'phq9')).toMatchObject({ change: -8, improved: true });
    expect(t.find((x) => x.type === 'who5')).toMatchObject({ change: 6, improved: true });
  });

  it('a single assessment makes no improvement claim', () => {
    expect(assessmentTrends([{ assessment_type: 'gad7', total_score: 9, severity: 'mild', created_at: '2026-10-01' }])[0].improved).toBeNull();
  });

  it('sleep link needs at least 3 poor and 3 good sleep days', () => {
    const row = (s: number, m: number) => ({ created_at: '2026-10-01', sleep_quality_int: s, mood_int: m });
    expect(sleepMoodLink([row(1, 3), row(2, 4), row(4, 7), row(5, 8), row(4, 7)])).toBeNull();
    expect(sleepMoodLink([row(1, 3), row(2, 4), row(1, 2), row(4, 7), row(5, 8), row(4, 6)])).toMatchObject({ lowSleepMood: 3, goodSleepMood: 7 });
  });

  it('bounce-back needs 4 recoveries', () => {
    expect(bounceBack([{ created_at: '2026-10-01', mood_int: 2, sleep_quality_int: null }, { created_at: '2026-10-03', mood_int: 7, sleep_quality_int: null }])).toBeNull();
  });

  it('actions done only once are left out', () => {
    expect(actionEfficacy([{ action_title: 'Walk', found_helpful: true, wellbeing_before: null, wellbeing_after: null }])).toEqual([]);
  });
});
