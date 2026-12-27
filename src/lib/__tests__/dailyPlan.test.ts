import { describe, expect, it } from 'vitest';
import { currentPlanDay, dayAfter, dayAnswered, fillPlanText, hourLabel, planFinished, stepIsCurrent, weekToReview } from '@/lib/dailyPlan';

const row = (day_number: number, first_done_on: string | null, done_steps: string[] = []) => ({ day_number, first_done_on, done_steps, evening_note: null });

describe('currentPlanDay', () => {
  it('starts on day 1', () => expect(currentPlanDay([], 28, '2026-12-25')).toBe(1));
  it('stays on a day started today', () => expect(currentPlanDay([row(1, '2026-12-25')], 28, '2026-12-25')).toBe(1));
  it('opens the next day on a later date', () => expect(currentPlanDay([row(1, '2026-12-25')], 28, '2026-12-26')).toBe(2));
  it('never skips days after a gap', () => expect(currentPlanDay([row(1, '2026-12-01'), row(2, '2026-12-02')], 28, '2026-12-20')).toBe(3));
  it('stops at the last day', () => expect(currentPlanDay([row(28, '2026-12-01')], 28, '2026-12-20')).toBe(28));
});

describe('planFinished', () => {
  it('needs every step of the last day', () => {
    expect(planFinished([row(28, '2026-12-01', ['morning', 'action'])], 28)).toBe(false);
    expect(planFinished([row(28, '2026-12-01', ['morning', 'action', 'evening'])], 28)).toBe(true);
  });
});

describe('fillPlanText', () => {
  const defaults = { situation: 'hard moments', goal: 'what matters' };
  it('puts the person\'s own words in', () => {
    expect(fillPlanText('Before {situation}, aim for {goal}.', 'Before {situation}, aim for {goal}.', { situation: 'meetings', goal: 'speak up' }, defaults, '8:00')).toBe('Before meetings, aim for speak up.');
  });
  it('uses the defaults when an answer is empty', () => {
    expect(fillPlanText('Notice {situation}.', 'Notice {situation}.', { situation: '  ' }, defaults, '8:00')).toBe('Notice hard moments.');
  });
  it('falls back to English if a translation lost a marker, so their words are never dropped', () => {
    expect(fillPlanText('Remarquez.', 'Notice {situation}.', { situation: 'meetings' }, defaults, '8:00')).toBe('Notice meetings.');
  });
});

describe('hourLabel', () => {
  it('writes the hour in the person\'s language', () => {
    expect(hourLabel('7', 'en-GB')).toMatch(/07:00|7:00/);
    expect(hourLabel(undefined, 'en')).toMatch(/8/);
  });
});

describe('answered days and looking back', () => {
  const done = (n: number) => ({ ...row(n, '2026-12-01'), outcome: 'expected' as const });
  it('counts a day once they say how it went, or ticked everything on an older plan', () => {
    expect(dayAnswered(done(1))).toBe(true);
    expect(dayAnswered(row(1, '2026-12-01', ['morning', 'action', 'evening']))).toBe(true);
    expect(dayAnswered(row(1, '2026-12-01', ['morning']))).toBe(false);
  });
  it('looks back on a week once, only when something was said in it', () => {
    expect(weekToReview([done(7)], 8, null)).toBe(1);
    expect(weekToReview([done(7)], 9, null)).toBeNull();
    expect(weekToReview([row(7, '2026-12-01')], 8, null)).toBeNull();
    expect(weekToReview([done(7)], 8, { reviews: { 1: { changed: '', helped: '', hard: '', next: '', agreed: true } } })).toBeNull();
  });
  it('writes a step again on a new day or in a new language, never once it is used', () => {
    const step = { title: 't', why: 'w', said: '', short: '', when: '', lines: [{ text: 'l' }], date: '2026-12-25', language: 'en' };
    expect(stepIsCurrent({ ...row(1, null), step }, '2026-12-25', 'en')).toBe(true);
    expect(stepIsCurrent({ ...row(1, null), step }, '2026-12-26', 'en')).toBe(false);
    expect(stepIsCurrent({ ...row(1, null), step }, '2026-12-25', 'fr')).toBe(false);
    expect(stepIsCurrent({ ...row(1, null), step: { ...step, written: 'mine' } }, '2026-12-26', 'en')).toBe(true);
  });
  it('knows the day after', () => expect(dayAfter('2026-12-31')).toBe('2027-01-01'));
});
