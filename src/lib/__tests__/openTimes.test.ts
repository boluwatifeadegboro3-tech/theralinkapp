import { describe, it, expect } from 'vitest';
import { nextOpenTimes, tooSoonToRefund } from '../openTimes';

const now = new Date(2026, 5, 10, 9, 0); // a Wednesday
const at = (id: string, day_of_week: number, start_time: string) => ({ id, day_of_week, start_time });
const ids = (r: { slot: { id: string } }[]) => r.map((x) => x.slot.id);

describe('open times a client can ask for', () => {
  it('offers later today, soonest first', () => {
    const r = nextOpenTimes([at('thu', 4, '10:00:00'), at('today', 3, '15:00:00')], null, { now });
    expect(ids(r).slice(0, 2)).toEqual(['today', 'thu']);
    expect(r[0].start).toEqual(new Date(2026, 5, 10, 15, 0));
  });

  it('leaves out times that have passed or start in under two hours', () => {
    const r = nextOpenTimes([at('past', 3, '08:00:00'), at('soon', 3, '10:30:00'), at('ok', 3, '11:00:00')], null, { now });
    expect(ids(r.filter((x) => x.start.getDate() === 10))).toEqual(['ok']);
  });

  it('leaves out taken times without shortening the list', () => {
    const r = nextOpenTimes([at('a', 3, '15:00:00'), at('b', 4, '15:00:00')], null, { now, max: 2, isTaken: (s) => s.getDate() === 10 });
    expect(r).toHaveLength(2);
  });

  it('reads the slot on the therapist\'s clock', () => {
    const utcNow = new Date(Date.UTC(2026, 5, 10, 9, 0));
    const r = nextOpenTimes([at('ny', 3, '09:00:00')], 'America/New_York', { now: utcNow });
    expect(r[0].start.toISOString()).toBe('2026-06-10T13:00:00.000Z');
  });

  it('still offers times when the saved time zone is not a real one', () => {
    expect(ids(nextOpenTimes([at('today', 3, '15:00:00')], 'London time', { now }))[0]).toBe('today');
  });

  it('knows when cancelling would no longer be refunded', () => {
    expect(tooSoonToRefund(new Date(2026, 5, 10, 15, 0), now)).toBe(true);
    expect(tooSoonToRefund(new Date(2026, 5, 11, 9, 0), now)).toBe(false);
  });
});
