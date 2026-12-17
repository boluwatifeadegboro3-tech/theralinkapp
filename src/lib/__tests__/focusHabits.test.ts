import { describe, it, expect } from 'vitest';
import { habitAdjustment, habitSummary } from '../../../supabase/functions/generate-focus-plan/habits';

const fb = (done: Record<string, number>, left: Record<string, number>) => ({
  helped: new Set<string>(), notHelped: new Set<string>(),
  doneByCat: new Map(Object.entries(done)), leftByCat: new Map(Object.entries(left)),
});

describe("tomorrow's focus learns from what they do", () => {
  it('lifts kinds of step they finish and lowers ones they leave, within bounds', () => {
    const f = fb({ social: 10 }, { journaling: 20 });
    expect(habitAdjustment('social', f)).toBe(2);
    expect(habitAdjustment('journaling', f)).toBe(-1.5);
    expect(habitAdjustment('movement', f)).toBe(0);
  });

  it('tells the writer in one plain sentence, only with enough evidence', () => {
    expect(habitSummary(fb({ social: 1 }, {}))).toBe('');
    const line = habitSummary(fb({ social: 3, practical: 2 }, { journaling: 4 }));
    expect(line).toContain('usually finish social, practical');
    expect(line).toContain('leave journaling steps undone');
  });
});
