// When a circle next meets, on the circle's own clock. No imports, so the
// app's tests read the same rules the circle reminders use.
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAY = 1440

/** Weekday (0 = Sunday) and minute of the day in a zone. No zone means UTC; an unknown one gives null. */
function clockIn(timezone: string | null, now: Date): { weekday: number; minute: number } | null {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone?.trim() || 'UTC', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(now)
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
    return { weekday: DAYS.indexOf(get('weekday').slice(0, 3)), minute: Number(get('hour')) * 60 + Number(get('minute')) }
  } catch {
    return null
  }
}

export interface CircleTime { day_of_week: number | null; start_time: string | null; timezone: string | null }

/** Minutes until the next start and whether that is still today there, or null when its time is not known. */
export function nextCircleStart(circle: CircleTime, now = new Date()): { minutes: number; today: boolean } | null {
  const start = /^(\d{1,2}):(\d{2})/.exec(circle.start_time ?? '')
  const clock = clockIn(circle.timezone, now)
  if (!start || !clock || circle.day_of_week === null) return null
  const startMinute = Number(start[1]) * 60 + Number(start[2])
  const minutes = ((circle.day_of_week - clock.weekday) * DAY + startMinute - clock.minute + 14 * DAY) % (7 * DAY)
  return { minutes, today: clock.minute + minutes < DAY }
}
