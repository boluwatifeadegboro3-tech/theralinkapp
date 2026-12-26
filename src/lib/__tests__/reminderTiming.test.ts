import { describe, it, expect } from 'vitest';
import { REMINDER_REPEAT_GUARD_MINUTES, reminderIsDue, shouldStayQuiet, usualReminderTime } from '../../../supabase/functions/_shared/reminder-timing';

describe('daily reminder timing', () => {
  it('nudges a little before their usual check-in time', () => {
    const times = ['2026-12-01T19:40:00Z', '2026-12-02T20:05:00Z', '2026-12-03T19:55:00Z', '2026-12-04T20:10:00Z', '2026-12-05T19:50:00Z'];
    expect(usualReminderTime(times, 'UTC')).toBe('19:25');
  });

  it('needs enough check-ins and never picks the middle of the night', () => {
    expect(usualReminderTime(['2026-12-01T19:40:00Z'], 'UTC')).toBeNull();
    const late = Array.from({ length: 5 }, (_, i) => `2026-12-0${i + 1}T23:50:00Z`);
    expect(usualReminderTime(late, 'UTC')).toBe('21:30');
  });

  it('goes quiet after three ignored days and comes back weekly', () => {
    const now = new Date('2026-12-17T12:00:00Z');
    expect(shouldStayQuiet('2026-12-16T09:00:00Z', '2026-12-16T19:00:00Z', now)).toBe(false);
    expect(shouldStayQuiet('2026-12-12T09:00:00Z', '2026-12-16T19:00:00Z', now)).toBe(true);
    expect(shouldStayQuiet('2026-12-01T09:00:00Z', '2026-12-09T19:00:00Z', now)).toBe(false);
    expect(shouldStayQuiet(null, null, now)).toBe(false);
  });
});

describe('a reminder at a chosen time', () => {
  const at = (time: string) => new Date(`2026-12-26T${time}Z`);

  it('is due at the time and for the next runs, so one lost run is caught up', () => {
    const runs = ['08:55', '09:00', '09:05', '09:10', '09:15', '09:20'].map((r) => reminderIsDue('09:03', 'UTC', at(`${r}:02`)));
    expect(runs).toEqual([false, true, true, true, true, false]);
  });

  it('follows the person\'s own clock and never carries on past midnight', () => {
    expect(reminderIsDue('09:00:00', 'Africa/Lagos', at('08:01:00'))).toBe(true);
    expect(reminderIsDue('23:55', 'UTC', at('00:00:00'))).toBe(false);
    expect(reminderIsDue(null, 'UTC', at('00:00:00'))).toBe(false);
  });

  it('is guarded against repeats for longer than it stays due', () => {
    expect(REMINDER_REPEAT_GUARD_MINUTES).toBeGreaterThan(20);
  });
});
