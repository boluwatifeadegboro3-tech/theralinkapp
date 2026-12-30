import { differenceInCalendarDays, isToday, isTomorrow } from 'date-fns';
import { format } from '@/lib/dateFormat';

/**
 * Why a client needs their therapist now, for Home and the Clients list.
 * Only things the therapist can act on: a safety flag, a message waiting for
 * a reply, a practice past its date. Check-ins never count, whether they are
 * low, late or missing.
 */
export interface NeedsYouClient {
  hasRiskFlag?: boolean | null;
  /** When the client's first unanswered message was sent. */
  waitingSince?: string | null;
  /** The earliest passed due date among practices not done yet. */
  practiceOverdueSince?: string | null;
}

export type NeedsYouReason =
  | { kind: 'safety' }
  | { kind: 'reply'; since: string }
  | { kind: 'overdue'; since: string };

export function needsYouReason(c: NeedsYouClient): NeedsYouReason | null {
  if (c.hasRiskFlag) return { kind: 'safety' };
  if (c.waitingSince) return { kind: 'reply', since: c.waitingSince };
  if (c.practiceOverdueSince) return { kind: 'overdue', since: c.practiceOverdueSince };
  return null;
}

const RANK = { safety: 0, reply: 1, overdue: 2 } as const;

/** Safety first, then replies, then practices; whoever has waited longest leads. */
export function peopleWhoNeedYou<T extends NeedsYouClient>(clients: T[]): { client: T; reason: NeedsYouReason }[] {
  const since = (r: NeedsYouReason) => (r.kind === 'safety' ? 0 : new Date(r.since).getTime());
  return clients
    .flatMap((client) => {
      const reason = needsYouReason(client);
      return reason ? [{ client, reason }] : [];
    })
    .sort((a, b) => RANK[a.reason.kind] - RANK[b.reason.kind] || since(a.reason) - since(b.reason));
}

/** The earliest due date that has passed (a practice due today is not late). */
export function overdueSince(rows: { status: string; due_date?: string | null }[], now = new Date()): string | null {
  const late = rows
    .filter((r) => r.status !== 'completed' && r.due_date && differenceInCalendarDays(now, new Date(r.due_date)) >= 1)
    .map((r) => r.due_date as string)
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
  return late[0] ?? null;
}

type Say = (english: string, values?: Record<string, string | number>) => string;

export function needsYouLine(reason: NeedsYouReason, say: Say, safetyLabel: string): string {
  if (reason.kind === 'safety') return safetyLabel;
  const d = new Date(reason.since);
  if (reason.kind === 'overdue') return say('Practice overdue since {{when}}', { when: format(d, 'd MMM') });
  return say('Waiting for your reply since {{when}}', { when: format(d, isToday(d) ? 'HH:mm' : 'd MMM') });
}

/** Undefined means the sessions could not be read, so nothing is claimed. */
export function nextSessionLine(at: string | null | undefined, say: Say): string | null {
  if (at === undefined) return null;
  if (at === null) return say('No session booked yet');
  const d = new Date(at);
  if (isToday(d)) return say('Next session today, {{time}}', { time: format(d, 'HH:mm') });
  if (isTomorrow(d)) return say('Next session tomorrow, {{time}}', { time: format(d, 'HH:mm') });
  return say('Next session {{when}}', { when: format(d, 'EEE d MMM, HH:mm') });
}
