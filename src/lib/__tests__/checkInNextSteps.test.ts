import { describe, it, expect } from 'vitest';
import { nextStepsAfterCheckIn } from '../checkInNextSteps';

const ids = (mood: number, topics: string[]) => nextStepsAfterCheckIn(mood, topics).map((s) => s.id);

describe('nextStepsAfterCheckIn', () => {
  it('starts with support for low mood and never shows more than three steps', () => {
    const steps = nextStepsAfterCheckIn(2, ['work', 'sleep', 'people', 'health']);
    expect(steps[0]).toMatchObject({ id: 'low', minutes: 3 });
    expect(steps).toHaveLength(3);
  });

  it('a rough or low mood gets relevant support without generic padding', () => {
    expect(ids(2, [])).toEqual(['low']);
    expect(ids(4, ['sleep'])).toEqual(['low', 'sleep']);
  });

  it('what is on their mind picks the matching moment', () => {
    expect(ids(6, ['Work'])).toEqual(['overwhelmed']);
    expect(ids(6, ['people'])).toEqual(['lonely']);
  });

  it('a good day offers a one-minute note on what helped', () => {
    expect(ids(8, ['nothing_specific'])).toEqual(['savour']);
  });
  it('a calm day does not prescribe an emergency calming exercise', () => {
    expect(ids(6, [])).toEqual(['savour']);
  });
});

import { isEveningHour, readNextSteps, writeNextSteps, markNextStepStarted } from '@/lib/checkInNextSteps';
describe('after check-in persistence and evening hours', () => {
  it('keeps steps across navigation until dismissed', () => {
    writeNextSteps('u1', { steps: nextStepsAfterCheckIn(3, []), started: [] });
    markNextStepStarted('u1', 'low');
    expect(readNextSteps('u1')?.started).toEqual(['low']);
    expect(readNextSteps('u1')?.steps.length).toBe(1);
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
