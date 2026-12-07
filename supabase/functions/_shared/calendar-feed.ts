// Builds the read-only calendar a therapist subscribes to from Google,
// Apple or Outlook. Titles stay neutral and never carry a client's name:
// the calendar is copied to an outside service, so it must not reveal who
// is in therapy. Each event links back into Theralink instead.

export interface FeedSession {
  id: string;
  scheduled_for: string;
  duration_minutes: number | null;
  status: string | null;
}

export const FEED_EVENT_TITLE = "Theralink session";
export const FEED_DEFAULT_MINUTES = 50;
export const FEED_CALENDAR_NAME = "Theralink sessions";

const pad = (n: number) => String(n).padStart(2, "0");

export function feedUtc(date: Date): string {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
}

function escapeText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

/** Calendar files limit a line to 75 bytes; longer lines continue on the next, indented. */
export function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const parts: string[] = [line.slice(0, 75)];
  for (let i = 75; i < line.length; i += 74) parts.push(` ${line.slice(i, i + 74)}`);
  return parts.join("\r\n");
}

/** Cancelled sessions and rows without a usable time never reach the calendar. */
export function feedSessions(sessions: FeedSession[]): FeedSession[] {
  return sessions.filter((s) => s.status !== "cancelled" && !Number.isNaN(new Date(s.scheduled_for).getTime()));
}

export function buildCalendarFeed(sessions: FeedSession[], appOrigin: string, now: Date = new Date()): string {
  const origin = appOrigin.replace(/\/+$/, "");
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Theralink//Sessions//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(FEED_CALENDAR_NAME)}`,
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
  ];
  for (const s of feedSessions(sessions)) {
    const start = new Date(s.scheduled_for);
    const minutes = s.duration_minutes && s.duration_minutes > 0 ? s.duration_minutes : FEED_DEFAULT_MINUTES;
    const end = new Date(start.getTime() + minutes * 60_000);
    const url = `${origin}/session-room/${s.id}`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${s.id}@theralinkapp.me`,
      `DTSTAMP:${feedUtc(now)}`,
      `DTSTART:${feedUtc(start)}`,
      `DTEND:${feedUtc(end)}`,
      `SUMMARY:${escapeText(FEED_EVENT_TITLE)}`,
      `DESCRIPTION:${escapeText(`Open this session in Theralink: ${url}`)}`,
      `URL:${url}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
