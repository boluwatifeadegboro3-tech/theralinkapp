import { describe, expect, it } from 'vitest';
import { eveningClosureSteps } from '../eveningClosure';
import { eveningOptions } from '../eveningWindDown';

describe('focus-aware evening closure', () => {
  it('keeps three steps, with the first chosen focus area in the middle', () => {
    const steps = eveningClosureSteps([{ group: 'work_and_money', items: ['work_stressing_me'] }, { group: 'relationships', items: ['conflict_with_family'] }]);
    expect(steps.map(item => item.id)).toEqual(['arrived', 'work_and_money', 'close']);
  });
  it('uses racing thoughts first when selected', () => {
    expect(eveningClosureSteps([{ group: 'daily_life_and_self', items: ['mind_wont_switch_off', 'sleep_stopped_working'] }]).map(item => item.id)).toEqual(['arrived', 'mind', 'close']);
  });
  it('lets the choice made on Home decide the middle step', () => {
    expect(eveningClosureSteps([{ group: 'work_and_money', items: ['work_stressing_me'] }], [], 'body').map(item => item.id)).toEqual(['arrived', 'body', 'close']);
  });
  it('does not invent a focus from unrecognised data', () => {
    expect(eveningClosureSteps([{ group: 'work_and_money', items: ['made_up'] }]).map(item => item.id)).toEqual(['arrived', 'sleep', 'close']);
  });
  it('evening choices lead to day closure instead of daytime problem-solving tools', () => {
    expect(eveningOptions({ feeling_tags: ['Anxious'] }).map(item => item.route)).toEqual(['/ritual/evening?pause=worry', '/ritual/evening?pause=sleep', '/ritual/evening?pause=body']);
  });
});