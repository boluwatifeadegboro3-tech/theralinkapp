import { describe, it, expect } from 'vitest';
import { daysOfMonth, didThatDay, feltOf, monthLine, moveMonth, readDay, readMonth, whatHelped, type MonthAction, type MonthEntry, type ProgressDay } from '../progressMonth';

const entry = (day: number, mood: number | null, more: Partial<MonthEntry> = {}): MonthEntry => ({ id: `e${day}${mood}`, at: new Date(2026, 11, day, 12).toISOString(), mood, feelings: [], words: '', moment: null, ...more });
const action = (title: string, helped: boolean | null, source: string | null = null): MonthAction => ({ id: title, at: new Date(2026, 11, 3, 12).toISOString(), title, source, helped });
const felt = (...f: ProgressDay['felt'][]) => f.map((x, i) => ({ key: String(i), felt: x, entries: [], actions: [] }));
const now = new Date(2026, 11, 31, 9);

describe('Progress month', () => {
  it('names a day by the middle of its check-ins', () => {
    expect([feltOf([7]), feltOf([5]), feltOf([4]), feltOf([2, 6]), feltOf([])]).toEqual(['good', 'okay', 'hard', 'hard', null]);
  });
  it('keeps days with only writing, without a feeling', () => {
    const days = daysOfMonth([entry(3, null), entry(4, 8)], [action('A walk', true)]);
    expect(days.get('2026-12-03')).toMatchObject({ felt: null });
    expect(days.get('2026-12-03')!.actions).toHaveLength(1);
    expect(days.get('2026-12-04')!.felt).toBe('good');
  });
  it('says nothing about a month until three days have a feeling, and "most" only when it is most', () => {
    expect(monthLine(felt('good', 'good', null))).toBe('early');
    expect(monthLine(felt('hard', 'hard', 'good'))).toBe('hard');
    expect(monthLine(felt('good', 'good', 'hard', 'okay'))).toBe('mixed');
  });
  it('names what helped only from their own answers', () => {
    expect(whatHelped([action('A walk', null), action('A walk', false)])).toBeNull();
    expect(whatHelped([action('Lonely', true, 'moment'), action('A walk', true), action('A walk', true)])).toMatchObject({ name: 'A walk', times: 2 });
  });
  it('names a Moment once, though it is stored twice', () => {
    const day = daysOfMonth([entry(3, null, { moment: 'Lonely' })], [action('Lonely', null, 'moment')]).get('2026-12-03')!;
    expect(didThatDay(day)).toEqual([{ name: 'The Lonely Moment', helped: false }]);
  });
  it('says how someone slept in words, from the last answer that day', () => {
    const slept = (sleep: number) => daysOfMonth([entry(3, null, { sleep: 5, id: 'first' }), entry(3, null, { sleep, id: 'last' })], []).get('2026-12-03')!.slept;
    expect([slept(5), slept(3), slept(2)]).toEqual(['well', 'okay', 'poor']);
  });
  it('ignores days and months that are not real or have not come yet', () => {
    expect([readDay('2026-12-31', now), readDay('2026-02-30', now), readDay('2027-01-01', now), readDay('x', now)]).toEqual(['2026-12-31', null, null, null]);
    expect([readMonth('2026-11', now), readMonth('2027-01', now), readMonth(null, now)]).toEqual(['2026-11', '2026-12', '2026-12']);
    expect([moveMonth('2026-12', 1), moveMonth('2026-01', -1)]).toEqual(['2027-01', '2025-12']);
  });
});
