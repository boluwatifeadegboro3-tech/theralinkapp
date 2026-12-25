import { describe, expect, it } from 'vitest';
import { lessonExtras } from '../readExercises';

describe('lessonExtras', () => {
  it('matches the lesson title first', () => {
    expect(lessonExtras('Why worry feels useful', 'Sleep that comes more easily')?.exercises).toEqual(['worry-tree', 'park-the-worry']);
    expect(lessonExtras('Why worry feels useful')?.practice).toBe('breathing');
  });

  it('falls back to the course name', () => {
    expect(lessonExtras('Week one', 'Grief comes in waves, not stages')?.exercises[0]).toBe('grief-wave-plan');
  });

  it('offers nothing when nothing fits', () => {
    expect(lessonExtras('Introduction', 'Welcome', 'Some opening words.')).toBeNull();
  });
});
