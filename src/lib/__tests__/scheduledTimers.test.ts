import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { nextCircleStart } from '../../../supabase/functions/_shared/circle-time';
import { afterWarning, isInactive, lastSeen } from '../../../supabase/functions/_shared/retention-rules';

describe('circle reminder times', () => {
  // Thursday 1 July 2027, 17:30 UTC: 18:30 in London, 13:30 in New York.
  const now = new Date('2027-07-01T17:30:00Z');
  const circle = (day_of_week: number, start_time: string | null, timezone: string | null) => ({ day_of_week, start_time, timezone });

  it("counts on the circle's own clock", () => {
    expect(nextCircleStart(circle(4, '19:00', 'Europe/London'), now)).toEqual({ minutes: 30, today: true });
    expect(nextCircleStart(circle(4, '19:00:00', 'America/New_York'), now)).toEqual({ minutes: 330, today: true });
    expect(nextCircleStart(circle(4, '18:00', null), now)).toEqual({ minutes: 30, today: true });
  });

  it('works past midnight, past the end of the week and after today has started', () => {
    expect(nextCircleStart(circle(5, '00:10', 'Europe/London'), new Date('2027-07-01T22:40:00Z'))).toEqual({ minutes: 30, today: false });
    expect(nextCircleStart(circle(0, '00:15', null), new Date('2027-07-03T23:45:00Z'))).toEqual({ minutes: 30, today: false });
    expect(nextCircleStart(circle(4, '18:00', 'Europe/London'), now)?.minutes).toBe(7 * 1440 - 30);
  });

  it('stays quiet when the time is not known', () => {
    expect(nextCircleStart(circle(4, null, null), now)).toBeNull();
    expect(nextCircleStart(circle(4, '19:00', 'Somewhere'), now)).toBeNull();
  });
});

describe('deleting inactive accounts', () => {
  const now = new Date('2030-03-01T03:00:00Z');
  const warned = '2030-01-15T03:00:00Z';

  it('keeps anyone who came back after the warning', () => {
    const seen = lastSeen('2027-01-01T00:00:00Z', '2030-01-20T00:00:00Z');
    expect(afterWarning(warned, seen, now)).toBe('keep');
  });

  it('waits the full 30 days, then deletes', () => {
    const seen = lastSeen('2027-01-01T00:00:00Z', null);
    expect(afterWarning('2030-02-10T03:00:00Z', seen, now)).toBe('wait');
    expect(afterWarning(warned, seen, now)).toBe('delete');
  });

  it('never treats an account with no record as inactive', () => {
    expect(isInactive(lastSeen(null, undefined), now)).toBe(false);
    expect(afterWarning(warned, null, now)).toBe('keep');
    expect(isInactive(lastSeen('2028-03-02T00:00:00Z'), now)).toBe(false);
    expect(isInactive(lastSeen('2028-02-01T00:00:00Z'), now)).toBe(true);
  });
});

describe('timers', () => {
  it('only call functions that accept the scheduler token', () => {
    const sql = readFileSync('supabase/migrations/20261226120000_repair_older_timers.sql', 'utf8');
    const functions = [...sql.matchAll(/^\s+\('[^']+',\s*'[^']+',\s*'([a-z-]+)'/gm)].map((m) => m[1]);
    expect(functions).toHaveLength(7);
    for (const fn of functions) {
      expect(readFileSync(`supabase/functions/${fn}/index.ts`, 'utf8'), fn).toContain('await isTrustedScheduler(req)');
    }
  });
});
