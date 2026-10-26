import { describe, it, expect } from 'vitest';
import { wellbeingScoreFor as clientWellbeingScoreFor } from '@/hooks/useProgressStory';
import { wellbeingScoreFor as serverWellbeingScoreFor } from '../../../supabase/functions/generate-weekly-recap/wellbeingScore.ts';

// Guards against the two deliberately-duplicated wellbeingScoreFor()
// formulas (client: useProgressStory.ts, server cron: generate-weekly-recap
// /wellbeingScore.ts) silently drifting apart. The two copies exist because
// edge functions can't import client React hooks, so the shared core
// formula is kept duplicated-but-identical by hand; this test is what
// actually enforces that, rather than the cross-referencing code comments
// alone. The two are *intentionally* allowed to differ outside that core —
// the client adds an activity/content nudge and accepts a single check-in,
// the server stays a pure 3+ check-in baseline — so this test only compares
// rows on the shared formula (3+ rows, no nudge applied) and separately
// pins the documented floor difference rather than asserting it away.

const ROW_MATRIX: Array<Record<string, number>> = [
  { mood_int: 7, stress_int: 4, sleep_quality_int: 3, energy_level_int: 4 },
  { mood_int: 2, stress_int: 9, sleep_quality_int: 1, energy_level_int: 2 },
  { mood_int: 10, stress_int: 1, sleep_quality_int: 5, energy_level_int: 5 },
];

const PARTIAL_FIELD_ROWS: Array<Record<string, number>> = [
  { mood_int: 6 },
  { stress_int: 5, sleep_quality_int: 2 },
  { energy_level_int: 3 },
];

describe('wellbeing score contract: client and server formulas stay identical', () => {
  it('matches on a representative mix of fully-answered check-ins', () => {
    expect(clientWellbeingScoreFor(ROW_MATRIX)).toBe(serverWellbeingScoreFor(ROW_MATRIX as any));
  });

  it('matches when rows only answer a subset of the four fields', () => {
    expect(clientWellbeingScoreFor(PARTIAL_FIELD_ROWS)).toBe(serverWellbeingScoreFor(PARTIAL_FIELD_ROWS as any));
  });

  it('matches on all-extreme rows (lowest and highest possible scores)', () => {
    const extremes = [
      { mood_int: 1, stress_int: 10, sleep_quality_int: 1, energy_level_int: 1 },
      { mood_int: 10, stress_int: 1, sleep_quality_int: 5, energy_level_int: 5 },
      { mood_int: 1, stress_int: 10, sleep_quality_int: 1, energy_level_int: 1 },
    ];
    expect(clientWellbeingScoreFor(extremes)).toBe(serverWellbeingScoreFor(extremes as any));
  });

  it('both return null on no check-ins', () => {
    expect(clientWellbeingScoreFor([])).toBeNull();
    expect(serverWellbeingScoreFor([])).toBeNull();
  });

  // Documented, intentional difference — pinned here so it stays a
  // deliberate choice rather than something this suite's other assertions
  // could be misread as contradicting.
  it('intentionally differs on the check-in floor: client scores from 1, server requires 3+', () => {
    const singleRow = [{ mood_int: 10, stress_int: 1, sleep_quality_int: 5, energy_level_int: 5 }];
    expect(clientWellbeingScoreFor(singleRow)).toBe(100);
    expect(serverWellbeingScoreFor(singleRow as any)).toBeNull();
  });
});
