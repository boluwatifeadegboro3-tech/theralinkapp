import { describe, expect, it } from 'vitest';
import { buildCalendarFeed, feedSessions } from '../../../supabase/functions/_shared/calendar-feed';

const now = new Date('2026-12-07T12:00:00Z');
const booked = { id: 'a1', scheduled_for: '2026-12-08T10:00:00Z', duration_minutes: 45, status: 'scheduled' };

describe('therapist calendar link', () => {
  it('leaves cancelled sessions out of the calendar', () => {
    const cancelled = { ...booked, id: 'c1', status: 'cancelled' };
    expect(feedSessions([booked, cancelled]).map((s) => s.id)).toEqual(['a1']);
    expect(buildCalendarFeed([booked, cancelled], 'https://theralinkapp.me', now)).not.toContain('c1@theralinkapp.me');
  });

  it('uses the neutral title and the therapist-chosen length', () => {
    const ics = buildCalendarFeed([booked], 'https://theralinkapp.me', now);
    expect(ics).toContain('SUMMARY:Theralink session\r\n');
    expect(ics).toContain('DTSTART:20261208T100000Z');
    expect(ics).toContain('DTEND:20261208T104500Z');
  });

  it('falls back to 50 minutes when no length was saved', () => {
    const ics = buildCalendarFeed([{ ...booked, duration_minutes: null }], 'https://theralinkapp.me', now);
    expect(ics).toContain('DTEND:20261208T105000Z');
  });

  it('links each event back to its Theralink session and keeps lines within 75 characters', () => {
    const ics = buildCalendarFeed([booked], 'https://theralinkapp.me/', now);
    expect(ics).toContain('URL:https://theralinkapp.me/session-room/a1');
    for (const line of ics.split('\r\n')) expect(line.length).toBeLessThanOrEqual(75);
  });

  it('is a valid empty calendar when nothing is booked', () => {
    const ics = buildCalendarFeed([], 'https://theralinkapp.me', now);
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics).not.toContain('BEGIN:VEVENT');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });
});
