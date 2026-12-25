import { describe, expect, it } from 'vitest';
import { DAILY_PLANS } from '@/config/dailyPlans';
import { WELLBEING_AREAS } from '@/config/libraryLists';

const MARKER = /\{(\w+)\}/g;

describe('daily plans', () => {
  const plans = Object.values(DAILY_PLANS);

  it('has a plan for the main topics', () => {
    for (const id of ['anxiety-fear', 'low-mood', 'sleep-rest', 'stress-overwhelm', 'thought-patterns']) expect(DAILY_PLANS[id]).toBeDefined();
  });

  it.each(plans.map((p) => [p.area, p] as const))('%s: belongs to a real topic, with 4 weeks of 7 full days', (_, plan) => {
    expect(WELLBEING_AREAS.some((a) => a.id === plan.area)).toBe(true);
    expect(plan.weeks).toHaveLength(4);
    expect(plan.days).toHaveLength(28);
    expect(plan.situations.length).toBeGreaterThanOrEqual(3);
    for (const day of plan.days) {
      for (const field of ['title', 'idea', 'morning', 'action', 'evening'] as const) {
        expect(day[field].trim().length, `${plan.area} ${day.title} ${field}`).toBeGreaterThan(3);
      }
    }
  });

  it.each(plans.map((p) => [p.area, p] as const))('%s: only uses the three markers the app fills in', (_, plan) => {
    const texts = [plan.title, plan.summary, ...plan.weeks.flatMap((w) => [w.title, w.intro]), ...plan.days.flatMap((d) => Object.values(d))];
    for (const text of texts) {
      for (const [, name] of text.matchAll(MARKER)) expect(['situation', 'goal', 'time'], text).toContain(name);
    }
  });

  it('day titles in a plan are all different, so no day repeats another', () => {
    for (const plan of plans) expect(new Set(plan.days.map((d) => d.title)).size).toBe(plan.days.length);
  });
});
