import { describe, it, expect } from 'vitest';
import { orderStepsForChoice, matchOwnWords } from '@/lib/momentChoice';

const steps = [
  { id: 'choice' },
  { id: 'shared-first' },
  { id: 'for-a', forOption: [0] },
  { id: 'only-b', onlyFor: [1] },
  { id: 'shared-last' },
];

describe('orderStepsForChoice', () => {
  it('keeps shared steps in place and puts the chosen option first among tailored ones', () => {
    expect(orderStepsForChoice(steps, 0, [1]).map((s) => s.id)).toEqual(['choice', 'shared-first', 'only-b', 'for-a', 'shared-last']);
    expect(orderStepsForChoice(steps, 0, [0]).map((s) => s.id)).toEqual(['choice', 'shared-first', 'for-a', 'shared-last']);
  });
  it('labels a tailored step with the tag of the option it serves', () => {
    const out = orderStepsForChoice(steps, 0, [1], ['For A', 'For B']);
    expect(out.find((s) => s.id === 'only-b')?.tag).toBe('For B');
    expect(out.find((s) => s.id === 'shared-first')?.tag).toBeUndefined();
  });
  it('matches written words to options by keyword', () => {
    expect(matchOwnWords('I had too much coffee', [['coffee'], ['stress']])).toEqual([0]);
  });
});
