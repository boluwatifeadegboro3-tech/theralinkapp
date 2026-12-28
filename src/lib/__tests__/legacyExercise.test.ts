import { describe, expect, it } from 'vitest';
import { legacyExerciseRows } from '../legacyExercise';

describe('earlier exercise writing', () => {
  it('keeps lists, nested words and numeric answers without translating them', () => {
    const label = (key: string) => `translated:${key}`;
    expect(legacyExerciseRows({ triggers: ['Work', 'Weekends'], senses: { see: 'The sea' }, intensity: 0 }, 'relapse_prevention', label, 'Saved exercise')).toEqual([
      { label: 'translated:tools:relapsePreventionPlan.sections.triggers.title', text: 'Work\nWeekends' },
      { label: 'Saved exercise', text: 'The sea' },
      { label: 'Saved exercise', text: '0' },
    ]);
  });
  it('returns no reader for missing or empty data', () => {
    for (const data of [null, undefined, '', {}, { triggers: [], commitments: ' ' }]) {
      expect(legacyExerciseRows(data, 'relapse_prevention', (key) => key, 'Saved exercise')).toEqual([]);
    }
  });
});