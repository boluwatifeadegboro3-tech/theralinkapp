import { describe, it, expect } from 'vitest';
import type { MonthEntry, ProgressDay } from '../progressMonth';
import { cameBack, comparedWithBefore, feelingChange, hardAfterPoorNights, hardDayQuote, hardFeelings, lifeLine, nightsLine, offerHelp, sleepChange } from '../progressReport';

const entry = (more: Partial<MonthEntry>): MonthEntry => ({ id: 'e', at: '', mood: null, feelings: [], words: '', moment: null, ...more });
const day = (n: number, felt: ProgressDay['felt'], more: Partial<ProgressDay> = {}): ProgressDay => ({ key: `2026-12-${String(n).padStart(2, '0')}`, felt, slept: null, entries: [], actions: [], ...more });
const days = (...f: ProgressDay['felt'][]) => f.map((x, i) => day(i + 1, x));

describe('Monthly report', () => {
  it('compares two months only when both have enough days, and only a clear change', () => {
    expect(comparedWithBefore(days('hard', 'hard', 'hard', 'hard'), days('good', 'good', 'good', 'good', 'good'))).toBeNull();
    expect(comparedWithBefore(days('good', 'good', 'good', 'okay', 'hard'), days('hard', 'hard', 'hard', 'good', 'good'))).toBe('lighter');
    expect(comparedWithBefore(days('hard', 'hard', 'hard', 'good', 'good'), days('good', 'good', 'good', 'okay', 'hard'))).toBe('harder');
    expect(comparedWithBefore(days('hard', 'good', 'good', 'good', 'good'), days('hard', 'good', 'good', 'good', 'good'))).toBeNull();
  });
  it('mentions poor nights only when it happened several times and less on other days', () => {
    const night = (f: ProgressDay['felt'], slept: ProgressDay['slept'], n: number) => day(n, f, { slept });
    const others = [night('good', 'well', 4), night('okay', 'well', 5), night('good', 'okay', 6)];
    expect(hardAfterPoorNights([night('hard', 'poor', 1), night('hard', 'poor', 2), ...others])).toBe(false);
    expect(hardAfterPoorNights([night('hard', 'poor', 1), night('hard', 'poor', 2), night('hard', 'poor', 3), ...others])).toBe(true);
    expect(hardAfterPoorNights([1, 2, 3, 4, 5, 6].map((n) => night(n < 4 ? 'hard' : 'good', 'poor', n)))).toBe(false);
  });
  it('compares sleep only with enough nights in both months', () => {
    const nights = (...s: ProgressDay['slept'][]) => s.map((slept, i) => day(i + 1, null, { slept }));
    expect(sleepChange(nights('well', 'well', 'well', 'well', 'well'), nights('poor', 'poor', 'poor', 'well', 'well'))).toBe('better');
    expect(sleepChange(nights('well', 'well'), nights('poor', 'poor', 'poor', 'well', 'well'))).toBeNull();
  });
  it('says "most nights" only when it was most, and nothing before three nights', () => {
    const nights = (...s: ProgressDay['slept'][]) => s.map((slept, i) => day(i + 1, null, { slept }));
    expect([nightsLine(nights('well', 'well')), nightsLine(nights('well', 'well', 'poor')), nightsLine(nights('poor', 'poor', 'well')), nightsLine(nights('well', 'poor', 'okay', 'well'))]).toEqual([null, 'well', 'poor', 'mixed']);
  });
  it('names feelings only when they come up more than once', () => {
    const sad = (n: number) => day(n, 'hard', { entries: [entry({ feelings: ['Sad'] })] });
    expect(hardFeelings([sad(1)])).toEqual([]);
    expect(hardFeelings([sad(1), sad(2)])).toEqual(['Sad']);
    expect(feelingChange([sad(1), sad(2), sad(3), day(4, 'good'), day(5, 'good')], days('good', 'good', 'good', 'good', 'good'))).toEqual({ more: 'Sad', less: null });
  });
  it('never quotes a day whose words may mean danger, nor a good day', () => {
    const words = 'We argued again about money.';
    expect(hardDayQuote([day(1, 'good', { entries: [entry({ words })] })])).toBeNull();
    expect(hardDayQuote([day(1, 'hard', { entries: [entry({ words }), entry({ words: 'x', risk: true })] })])).toBeNull();
    expect(hardDayQuote([day(1, 'hard', { entries: [entry({ words })] })])).toEqual({ words, day: '2026-12-01' });
  });
  it('says they came back only when they did, every time', () => {
    expect(cameBack([day(1, 'hard'), day(5, 'good')], '2026-12-31')).toBe(true);
    expect(cameBack([day(1, 'hard'), day(15, 'good')], '2026-12-31')).toBe(false);
    expect(cameBack([day(30, 'hard')], '2026-12-31')).toBe(false);
    expect(cameBack([], '2026-12-31')).toBe(false);
  });
  it('offers a person after a hard month or worrying words, even on an easier month', () => {
    expect(offerHelp(days('hard', 'hard', 'good'))).toBe(true);
    expect(offerHelp([day(1, 'good', { entries: [entry({ risk: true })] })])).toBe(true);
    expect(offerHelp(days('good', 'good', 'good'))).toBe(false);
  });
  it('uses something from their life only with two dates that fit and nothing worrying in it', () => {
    const item = { id: 'a', label: 'Work kept coming up.', kind: 'life', quote: '', sentence: '', dates: ['2026-12-01', '2026-12-04'], sources: [] } as never;
    expect(lifeLine([item], () => true, () => false)).toBe('Work kept coming up.');
    expect(lifeLine([item], (d) => d === '2026-12-01', () => false)).toBeNull();
    expect(lifeLine([item], () => true, () => true)).toBeNull();
    expect(lifeLine(undefined, () => true, () => false)).toBeNull();
  });
});
