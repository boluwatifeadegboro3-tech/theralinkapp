import { describe, expect, it } from 'vitest';
import { legacyRatingColumns, WEEKLY_CHECKUP_DB_MODE } from '@/lib/weeklyCheckUp';

describe('weekly check-up save columns', () => {
  it('keeps zero ratings inside the database ranges', () => {
    expect(legacyRatingColumns({ emotional: 0, stress: 0, sleep: 0 })).toEqual({ mood_int: 1, stress_int: 1, sleep_quality_int: 1 });
    expect(legacyRatingColumns({ emotional: 10, stress: 10, sleep: 10 })).toEqual({ mood_int: 10, stress_int: 10, sleep_quality_int: 5 });
    expect(legacyRatingColumns({ emotional: null, stress: undefined, sleep: null })).toEqual({ mood_int: null, stress_int: null, sleep_quality_int: null });
  });
  it('saves under a mode the check_ins constraint accepts', () => {
    expect(['guided', 'dump', 'voice', 'quick', 'flow_v1', 'evening_ritual', 'reflection', 'tool_reflection']).toContain(WEEKLY_CHECKUP_DB_MODE);
  });
});
