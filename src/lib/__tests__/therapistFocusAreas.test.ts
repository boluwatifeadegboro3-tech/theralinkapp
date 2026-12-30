import { describe, expect, it } from 'vitest';
import { FOCUS_AREAS, FOCUS_AREA_GROUPS } from '../therapistFocusAreas';

describe('areas a therapist helps with', () => {
  it('sit in six groups, each area once', () => {
    expect(FOCUS_AREA_GROUPS).toHaveLength(6);
    expect(new Set(FOCUS_AREAS).size).toBe(FOCUS_AREAS.length);
  });
});
