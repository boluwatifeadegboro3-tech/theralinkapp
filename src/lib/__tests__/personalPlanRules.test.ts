import { describe, expect, it } from 'vitest';
import { cleanReview, cleanStep, cleanWeeks, planNeedsHelp, planUserPrompt, readRequest, safePast } from '../../../supabase/functions/_shared/personal-plan';

const STORY = "I went quiet in Monday's meeting";
const step = (extra = {}) => ({ title: 'Ask one question.', why: 'You said you went quiet. Go early.', said: 'went quiet', short: 'Go early.', when: '', lines: [{ text: 'Write it.', write: true }, { text: 'Ask it.' }], ...extra });

describe('what AI may write in a plan', () => {
  it('keeps a quote only when the person really wrote it', () => {
    expect(cleanStep(step(), [STORY])?.said).toBe('went quiet');
    expect(cleanStep(step({ why: 'You said you shouted at Sam.', said: 'shouted at Sam' }), [STORY])?.said).toBe('');
    expect(cleanStep(step({ said: 'not in the reason' }), ['not in the reason'])?.said).toBe('');
  });
  it('refuses unusable or unsafe answers', () => {
    expect(cleanStep(null, [])).toBeNull();
    expect(cleanStep(step({ lines: [] }), [])).toBeNull();
    expect(cleanStep(step({ title: 'I want to kill myself' }), [])).toBeNull();
    expect(cleanWeeks({ weeks: ['a', 'b', 'c'] })).toBeNull();
    expect(cleanReview({ changed: '', helped: '', hard: '', next: 'x' })).toBeNull();
  });
  it('allows one box to write in, and four lines at most', () => {
    const s = cleanStep(step({ lines: Array.from({ length: 6 }, (_, i) => ({ text: `Line ${i}`, write: true })) }), []);
    expect(s?.lines).toHaveLength(4);
    expect(s?.lines.filter((l) => l.write)).toHaveLength(1);
  });
});

describe('what reaches AI', () => {
  it('sends people to human help before anything is written', () => {
    expect(planNeedsHelp({ story: 'I want to kill myself', when: '', goal: '', week: '' })).toBe(true);
    expect(planNeedsHelp({ story: STORY, when: '', goal: '', week: '' })).toBe(false);
  });
  it('leaves out notes with crisis words, and says when the newest is one', () => {
    const past = [{ day: 1, title: 'a', outcome: null, note: 'fine' }, { day: 2, title: 'b', outcome: null, note: 'I want to kill myself' }];
    expect(safePast(past)).toMatchObject({ latestFlagged: true, past: [{ note: 'fine' }, { note: '' }] });
  });
  it('trims and refuses requests, and names the weekday', () => {
    expect(readRequest({ kind: 'other' })).toBeNull();
    const r = readRequest({ kind: 'step', topic: 'Anxiety', story: 'x'.repeat(2000), date: '2026-12-28', day: 99, past: 'no' });
    expect(r?.story).toHaveLength(600);
    expect(r?.day).toBe(1);
    expect(planUserPrompt(r!)).toContain('a Monday');
  });
});
