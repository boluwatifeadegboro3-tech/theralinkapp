import type { Circle } from './types';
import { dateLanguage } from '@/lib/dateFormat';

/** "7:00 PM" in the reader's locale from a "19:00" style time. */
export function formatCircleTime(start: string | null): string | null {
  if (!start) return null;
  const [h, m] = start.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h)) return start;
  const d = new Date(2026, 0, 1, h, Number.isNaN(m) ? 0 : m);
  return d.toLocaleTimeString(dateLanguage(), { hour: 'numeric', minute: '2-digit' });
}

/** The next date this circle meets, from its weekday and start time. */
export function nextCircleDate(circle: Pick<Circle, 'day_of_week' | 'start_time'>, now = new Date()): Date | null {
  if (circle.day_of_week === null || circle.day_of_week === undefined) return null;
  const [h, m] = (circle.start_time ?? '00:00').split(':').map((n) => parseInt(n, 10));
  const d = new Date(now);
  d.setHours(Number.isNaN(h) ? 0 : h, Number.isNaN(m) ? 0 : m, 0, 0);
  let add = (circle.day_of_week - now.getDay() + 7) % 7;
  if (add === 0 && d.getTime() <= now.getTime()) add = 7;
  d.setDate(d.getDate() + add);
  return d;
}
