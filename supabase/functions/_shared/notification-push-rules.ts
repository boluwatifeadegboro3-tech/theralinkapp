// Which in-app notifications become a push, and when. No imports, so the
// app's tests read the same rules the send-notification-push sweep uses.

export type PushCategory = 'safety' | 'money' | 'messages' | 'connections' | 'sessions' | 'system'

export interface PushPrefs {
  push_messages?: boolean | null
  push_new_connection?: boolean | null
  push_session_request?: boolean | null
  push_system_updates?: boolean | null
}

export interface AvailabilityWindow { day: number; start: string; end: string }

/** The hours someone asked not to be disturbed (user_preferences.quiet_from / quiet_until). Empty means never. */
export interface QuietHours { from?: string | null; until?: string | null }

/** Sent at a time the person picked themselves, so quiet hours never hold them. */
const AT_THEIR_OWN_TIME = new Set(['self_reminder', 'daily_quote', 'weekly_progress_summary'])

/** Notifications older than this are never pushed: news that late is just noise. */
export const PUSH_MAX_AGE_MS = 24 * 60 * 60 * 1000

export function pushCategory(kind: string): PushCategory {
  if (kind === 'risk_flag') return 'safety'
  if (kind.startsWith('payment_')) return 'money'
  if (/(^|_)message$/.test(kind) || kind.endsWith('_message')) return 'messages'
  if (kind.startsWith('session_')) return 'sessions'
  if (
    kind.startsWith('connection_') || kind.startsWith('client_') || kind.startsWith('therapist_') ||
    kind === 'new_assignment'
  ) return 'connections'
  return 'system'
}

/** The person's switch for this kind (missing preferences mean "on"). Safety and money always go. */
export function pushAllowedByPrefs(kind: string, prefs: PushPrefs | null | undefined): boolean {
  const p = prefs ?? {}
  switch (pushCategory(kind)) {
    case 'safety':
    case 'money':
      return true
    case 'messages': return p.push_messages !== false
    case 'connections': return p.push_new_connection !== false
    case 'sessions': return p.push_session_request !== false
    default: return p.push_system_updates !== false
  }
}

function minutes(hhmm: string): number | null {
  // Postgres sends a time as HH:MM:SS.
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(hhmm ?? '')
  if (!m) return null
  return Number(m[1]) * 60 + Number(m[2])
}

/**
 * True when `weekday` (0 = Sunday) and `minuteOfDay` fall inside one of the
 * windows. No windows means always. A window may run past midnight.
 */
export function insideAvailability(windows: AvailabilityWindow[] | null | undefined, weekday: number, minuteOfDay: number): boolean {
  const list = (windows ?? []).filter((w) => minutes(w.start) !== null && minutes(w.end) !== null)
  if (list.length === 0) return true
  return list.some((w) => {
    const start = minutes(w.start)!
    const end = minutes(w.end)!
    if (start <= end) return w.day === weekday && minuteOfDay >= start && minuteOfDay < end
    // Overnight: the evening part on its own day, the morning part on the next.
    return (w.day === weekday && minuteOfDay >= start) || ((w.day + 1) % 7 === weekday && minuteOfDay < end)
  })
}

/** True inside the person's quiet hours, which usually run past midnight. */
export function insideQuietHours(quiet: QuietHours | null | undefined, minuteOfDay: number): boolean {
  const from = minutes(quiet?.from ?? '')
  const until = minutes(quiet?.until ?? '')
  if (from === null || until === null || from === until) return false
  return from < until
    ? minuteOfDay >= from && minuteOfDay < until
    : minuteOfDay >= from || minuteOfDay < until
}

export type PushDecision = 'send' | 'wait' | 'skip'

/**
 * send: push now. wait: inside quiet hours or outside a therapist's
 * availability windows, try on a later sweep. skip: never push this one (switched off, or too old).
 */
export function decidePush(input: {
  kind: string
  ageMs: number
  prefs: PushPrefs | null | undefined
  windows?: AvailabilityWindow[] | null
  quiet?: QuietHours | null
  weekday: number
  minuteOfDay: number
}): PushDecision {
  if (input.ageMs > PUSH_MAX_AGE_MS) return 'skip'
  if (!pushAllowedByPrefs(input.kind, input.prefs)) return 'skip'
  if (pushCategory(input.kind) === 'safety') return 'send'
  if (!AT_THEIR_OWN_TIME.has(input.kind) && insideQuietHours(input.quiet, input.minuteOfDay)) return 'wait'
  return insideAvailability(input.windows, input.weekday, input.minuteOfDay) ? 'send' : 'wait'
}

/**
 * What the lock screen shows. Push text is visible to anyone near the phone,
 * so messages and safety alerts never carry their words: only the title and
 * a nudge to open Theralink, where the person reads it privately.
 */
export function pushText(kind: string, title: string | null, body: string | null): { title: string; body: string } {
  const safeTitle = String(title ?? 'Theralink').slice(0, 120)
  const category = pushCategory(kind)
  if (category === 'messages' || category === 'safety') {
    return { title: safeTitle, body: 'Open Theralink to read it.' }
  }
  return { title: safeTitle, body: String(body ?? '').slice(0, 240) }
}
