import { describe, expect, it } from 'vitest';
import { findPattern, lastNights, readNight, type Night } from '../sleepDiary';

const night = (day: number, more: Partial<Night> = {}): Night => ({ morning: `2026-05-${String(day).padStart(2, '0')}`, off: '23:00', up: '07:00', fall: 0, awake: 0, factors: [], rested: 2, ...more });
const week = (more: (i: number) => Partial<Night>) => Array.from({ length: 7 }, (_, i) => night(i + 1, more(i)));

describe('sleep diary', () => {
  it('sees very different mornings first', () => {
    expect(findPattern(week((i) => ({ up: i > 4 ? '10:20' : '07:10', fall: 3 })))).toEqual({ kind: 'get_up', from: '07:10', to: '10:20', by: '07:15' });
  });
  it('names something that was there on poor nights and not on others', () => {
    expect(findPattern(week((i) => (i < 3 ? { rested: 0, factors: [1] } : {})))).toEqual({ kind: 'factor', factor: 1 });
  });
  it('does not blame what was there every night, or pain', () => {
    expect(findPattern(week((i) => ({ rested: i < 3 ? 0 : 2, factors: [0] })))).toEqual({ kind: 'steady' });
    expect(findPattern(week((i) => (i < 3 ? { rested: 0, factors: [6] } : {})))).toEqual({ kind: 'steady' });
  });
  it('finds long nights, and tiredness without a cause', () => {
    expect(findPattern(week(() => ({ fall: 2 }))).kind).toBe('falling_asleep');
    expect(findPattern(week(() => ({ awake: 3 }))).kind).toBe('awake');
    expect(findPattern(week(() => ({ rested: 0 }))).kind).toBe('unrefreshed');
    // "I do not know" is not a long night.
    expect(findPattern(week(() => ({ fall: 4, awake: 4 }))).kind).toBe('steady');
  });
  it('uses the last seven mornings of two weeks, one each', () => {
    const nights = [night(1), ...Array.from({ length: 9 }, (_, i) => night(i + 12)), night(20, { up: '08:00' }), night(25)];
    const last = lastNights(nights, '2026-05-20');
    expect(last.map((n) => n.morning.slice(8))).toEqual(['14', '15', '16', '17', '18', '19', '20']);
    expect(last[6].up).toBe('08:00');
  });
  it('skips diary entries from before', () => {
    expect(readNight({ bed_time: 'late' })).toBeNull();
    expect(readNight({ state: { night: night(1) } })?.up).toBe('07:00');
  });
});
