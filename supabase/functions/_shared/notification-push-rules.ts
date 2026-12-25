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
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm ?? '')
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

export type PushDecision = 'send' | 'wait' | 'skip'

/**
 * send: push now. wait: outside the person's availability windows, try on a
 * later sweep. skip: never push this one (switched off, or too old).
 */
export function decidePush(input: {
  kind: string
  ageMs: number
  prefs: PushPrefs | null | undefined
  windows?: AvailabilityWindow[] | null
  weekday: number
  minuteOfDay: number
}): PushDecision {
  if (input.ageMs > PUSH_MAX_AGE_MS) return 'skip'
  if (!pushAllowedByPrefs(input.kind, input.prefs)) return 'skip'
  if (pushCategory(input.kind) === 'safety') return 'send'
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
