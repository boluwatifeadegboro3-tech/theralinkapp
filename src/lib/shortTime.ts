
import { dateLanguage } from '@/lib/dateFormat';/** Short relative time: "5m ago", "2h ago", "Yesterday", "3 days ago", "12 Dec". */
export function shortTime(iso: string, now = Date.now()): string {
  const d = new Date(iso);
  const mins = Math.max(0, Math.round((now - d.getTime()) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 2) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString(dateLanguage(), { day: 'numeric', month: 'short' });
}
