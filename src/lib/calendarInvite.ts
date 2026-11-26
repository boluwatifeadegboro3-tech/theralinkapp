/**
 * Calendar files for booked sessions. The event title stays neutral
 * ("Theralink session") so a shared or synced calendar never says "therapy",
 * and the join link points back into Theralink rather than the video room.
 */
export interface CalendarSession {
  id: string;
  start: Date;
  durationMinutes?: number | null;
  /** Page in Theralink where the person joins this session. */
  joinPageUrl: string;
}

export const DEFAULT_SESSION_MINUTES = 50;
export const CALENDAR_EVENT_TITLE = 'Theralink session';

const pad = (n: number) => String(n).padStart(2, '0');

/** UTC timestamp in the basic format calendar apps expect, e.g. 20261122T090000Z. */
export function toIcsUtc(date: Date): string {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
}

function escapeText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
}

export function sessionEnd(session: CalendarSession): Date {
  const minutes = session.durationMinutes && session.durationMinutes > 0 ? session.durationMinutes : DEFAULT_SESSION_MINUTES;
  return new Date(session.start.getTime() + minutes * 60_000);
}

export function buildSessionIcs(session: CalendarSession, now: Date = new Date()): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Theralink//Sessions//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${session.id}@theralinkapp.me`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART:${toIcsUtc(session.start)}`,
    `DTEND:${toIcsUtc(sessionEnd(session))}`,
    `SUMMARY:${escapeText(CALENDAR_EVENT_TITLE)}`,
    `DESCRIPTION:${escapeText(`Join from Theralink: ${session.joinPageUrl}`)}`,
    `URL:${session.joinPageUrl}`,
    // A reminder 30 minutes before, matching Theralink's own session reminder.
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(CALENDAR_EVENT_TITLE)}`,
    'TRIGGER:-PT30M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}

/** Google Calendar's "add event" link for people who don't use calendar files. */
export function googleCalendarUrl(session: CalendarSession): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: CALENDAR_EVENT_TITLE,
    dates: `${toIcsUtc(session.start)}/${toIcsUtc(sessionEnd(session))}`,
    details: `Join from Theralink: ${session.joinPageUrl}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function downloadSessionIcs(session: CalendarSession): void {
  const blob = new Blob([buildSessionIcs(session)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'theralink-session.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
