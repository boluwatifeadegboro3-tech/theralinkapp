import { describe, expect, it } from 'vitest';
import { eveningClosureSteps } from '../eveningClosure';
import { eveningOptions } from '../eveningWindDown';

describe('focus-aware evening closure', () => {
  it('includes the selected work and relationship areas between arrival and closure', () => {
    const steps = eveningClosureSteps([{ group: 'work_and_money', items: ['work_stressing_me'] }, { group: 'relationships', items: ['conflict_with_family'] }]);
    expect(steps.map(item => item.id)).toEqual(['arrived', 'work_and_money', 'relationships', 'close']);
  });
  it('gives separate resting steps for explicitly selected racing thoughts and sleep', () => {
    expect(eveningClosureSteps([{ group: 'daily_life_and_self', items: ['mind_wont_switch_off', 'sleep_stopped_working'] }]).map(item => item.id)).toEqual(['arrived', 'mind', 'sleep', 'close']);
  });
  it('does not invent a focus from unrecognised data', () => {
    expect(eveningClosureSteps([{ group: 'work_and_money', items: ['made_up'] }]).map(item => item.id)).toEqual(['arrived', 'sleep', 'close']);
  });
  it('evening choices lead to day closure instead of daytime problem-solving tools', () => {
    expect(eveningOptions({ feeling_tags: ['Anxious'] }).map(item => item.route)).toEqual(['/ritual/evening?pause=worry', '/ritual/evening?pause=sleep', '/ritual/evening?pause=body']);
  });
});