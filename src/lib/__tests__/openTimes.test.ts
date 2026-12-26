import { describe, it, expect } from 'vitest';
import { bookingDays, nextOpenTimes, tooSoonToRefund } from '../openTimes';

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

  it('leaves out taken times', () => {
    const r = nextOpenTimes([at('a', 3, '15:00:00'), at('b', 4, '15:00:00')], null, { now, isTaken: (s) => s.getDate() === 10 });
    expect(r[0].slot.id).toBe('b');
  });

  it('offers every hour of a long block that a whole session fits in', () => {
    const block = { ...at('long', 4, '09:30:00'), end_time: '13:00:00' };
    const [thursday] = bookingDays(nextOpenTimes([block], null, { now }), [], now);
    expect(thursday.times.map((x) => x.start.getHours() + ':' + x.start.getMinutes())).toEqual(['9:30', '10:30', '11:30']);
  });

  it('still offers a short block, and offers a time once when blocks overlap', () => {
    const short = { ...at('short', 4, '09:00:00'), end_time: '09:30:00' };
    const longer = { ...at('longer', 4, '09:00:00'), end_time: '10:00:00' };
    const [thursday] = bookingDays(nextOpenTimes([short, longer], null, { now }), [], now);
    expect(thursday.times).toHaveLength(1);
  });

  it('keeps every time the client has booked or asked for on the same day, marked', () => {
    const block = { ...at('long', 4, '09:00:00'), end_time: '13:00:00' };
    const own = [{ start: new Date(2026, 5, 11, 10, 0), state: 'booked' as const }, { start: new Date(2026, 5, 11, 12, 0), state: 'requested' as const }];
    const [thursday] = bookingDays(nextOpenTimes([block], null, { now, isTaken: (s) => s.getTime() === own[0].start.getTime() }), own, now);
    expect(thursday.times.map((x) => [x.start.getHours(), x.state])).toEqual([[9, undefined], [10, 'booked'], [11, undefined], [12, 'requested']]);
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
