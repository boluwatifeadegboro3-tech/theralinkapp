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

import { isEveningHour, readNextSteps, writeNextSteps, markNextStepStarted } from '@/lib/checkInNextSteps';
describe('after check-in persistence and evening hours', () => {
  it('keeps steps across navigation until dismissed', () => {
    writeNextSteps('u1', { steps: nextStepsAfterCheckIn(3, []), started: [] });
    markNextStepStarted('u1', 'breathe');
    expect(readNextSteps('u1')?.started).toEqual(['breathe']);
    expect(readNextSteps('u1')?.steps.length).toBe(3);
    writeNextSteps('u1', null);
    expect(readNextSteps('u1')).toBeNull();
  });
  it('evening is 8pm to 4am', () => {
    expect(isEveningHour(20)).toBe(true);
    expect(isEveningHour(3)).toBe(true);
    expect(isEveningHour(4)).toBe(false);
    expect(isEveningHour(19)).toBe(false);
  });
});
