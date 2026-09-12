/**
 * Convert a wall-clock time on a given date, understood to be in `timeZone`,
 * into the correct UTC instant — without any external timezone library.
 *
 * Standard trick: treat the wall clock as if it were already UTC (G0), see
 * what that instant renders as when displayed in `timeZone` (G1), then the
 * difference is that zone's UTC offset at this date. The true instant is
 * G0 shifted back by that same offset: U = 2*G0 - G1.
 */
export function zonedWallTimeToUtc(
  date: Date,
  hours: number,
  minutes: number,
  timeZone: string,
): Date {
  const g0 = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes, 0);

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(g0));

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? '0');
  const hour = get('hour') % 24; // Intl can render midnight as "24"

  const g1 = Date.UTC(get('year'), get('month') - 1, get('day'), hour, get('minute'), get('second'));

  return new Date(2 * g0 - g1);
}
