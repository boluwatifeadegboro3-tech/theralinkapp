import { describe, it, expect } from 'vitest';
import { nextStepsAfterCheckIn } from '../checkInNextSteps';

const ids = (mood: number, topics: string[]) => nextStepsAfterCheckIn(mood, topics).map((s) => s.id);

describe('nextStepsAfterCheckIn', () => {
  it('always starts with the two-minute breath and never shows more than three steps', () => {
    const steps = nextStepsAfterCheckIn(2, ['work', 'sleep', 'people', 'health']);
    expect(steps[0]).toMatchObject({ id: 'breathe', minutes: 2 });
    expect(steps).toHaveLength(3);
  });

  it('a rough or low mood gets the low-mood moment straight after the breath', () => {
    expect(ids(2, [])).toEqual(['breathe', 'low', 'ground']);
    expect(ids(4, ['sleep'])).toEqual(['breathe', 'low', 'sleep']);
  });

  it('what is on their mind picks the matching moment', () => {
    expect(ids(6, ['Work'])).toEqual(['breathe', 'overwhelmed', 'ground']);
    expect(ids(6, ['people'])).toEqual(['breathe', 'lonely', 'ground']);
  });

  it('a good day offers a one-minute note on what helped', () => {
    expect(ids(8, ['nothing_specific'])).toEqual(['breathe', 'savour', 'ground']);
  });
});
