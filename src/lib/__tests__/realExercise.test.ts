import { describe, expect, it } from 'vitest';
import { REAL_EXERCISES } from '@/config/realExercises';
import { chosenThings, followUpAt, liftedGroups, nextText, noPicks, pageAnswered, readEntry } from '../realExercise';

const now = new Date('2026-05-04T10:00');
const fear = REAL_EXERCISES['fear-prediction-test'];
const mood = REAL_EXERCISES['mood-activity-plan'];

describe('real exercises', () => {
  it('asks after the time the person chose, and never in the past', () => {
    const at = fear.ask.flat().find((s) => s.kind === 'when')!;
    const later = followUpAt(fear, { ...noPicks(), when: { [at.id]: '2026-05-05T13:00' } }, now)!;
    expect(later.getTime()).toBe(new Date('2026-05-05T13:00').getTime() + fear.go!.askAfter! * 60000);
    expect(followUpAt(fear, { ...noPicks(), when: { [at.id]: '2020-01-01T13:00' } }, now)!.getTime()).toBeGreaterThan(now.getTime());
  });

  it('asks the next day when no time was chosen, and a week later for the low mood week', () => {
    expect(followUpAt(fear, noPicks(), now)!.getTime() - now.getTime()).toBe(86400000);
    expect(followUpAt(mood, noPicks(), now)!.getTime() - now.getTime()).toBe(mood.go!.askInDays! * 86400000);
  });

  it('lets a page of small things go on with only one chosen', () => {
    const page = mood.ask[0];
    expect(pageAnswered(mood, page, {}, noPicks())).toBe(false);
    expect(pageAnswered(mood, page, {}, { ...noPicks(), picks: { [page[0].id]: [0] } })).toBe(true);
    expect(pageAnswered(mood, page, {}, { ...noPicks(), own: { [page[1].id]: ['Text my sister'] } })).toBe(true);
  });

  it('needs words in a box that is not optional', () => {
    const page = [fear.ask.flat().find((s) => s.kind === 'write' && !s.optional)!];
    expect(pageAnswered(fear, page, { [page[0].id]: '   ' }, noPicks())).toBe(false);
    expect(pageAnswered(fear, page, { [page[0].id]: 'Lunch' }, noPicks())).toBe(true);
  });

  it('sorts the week by what lifted them', () => {
    expect(liftedGroups(['walk', 'dishes', 'sister'], { 0: 1, 1: 3, 2: 0 })).toEqual([['sister'], ['walk'], [], ['dishes']]);
  });

  it('keeps the person\'s own words unread by translation', () => {
    const step = mood.after!.flat().find((s) => s.kind === 'each')!;
    const [first] = mood.ask[0];
    expect(chosenThings(mood, step, { ...noPicks(), picks: { [first.id]: [0] }, own: { [first.id]: ['mine'] } }, (t) => t.toUpperCase())).toEqual([first.options![0].toUpperCase(), 'mine']);
  });

  it('gives advice for how it went, and reads older entries as nothing', () => {
    const { by, texts } = fear.found.next;
    if (by) expect(nextText(fear, { ...noPicks(), picks: { [by]: [2] } })).toBe(texts[2]);
    expect(readEntry({ a: 1 })).toBeNull();
    expect(readEntry({ title: 'x', answers: {}, state: {} })?.state).toEqual(noPicks());
  });
});
