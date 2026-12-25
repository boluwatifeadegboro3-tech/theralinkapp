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

describe('lessons in the newer courses', () => {
  it.each([
    ['Boom and bust', 'Living well with long-term illness and pain', 'living-with-illness'],
    ['Fear of fear', 'Understanding and easing panic attacks', 'panic-reset'],
    ['Body noise', "Health worries that won't settle", 'health-worry-check'],
    ['Hidden compulsions', 'Intrusive thoughts and OCD', 'ride-out-a-compulsion'],
    ['The first days and weeks', 'After a betrayal', 'after-betrayal'],
    ['Waves of grief', 'Separating well: the end of a long relationship', 'co-parenting-message'],
  ])('%s (%s) offers a fitting exercise', (title, course, first) => {
    expect(lessonExtras(title, course, '')?.exercises[0]).toBe(first);
  });
});
