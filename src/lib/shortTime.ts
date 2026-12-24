import { inEnglish, type Say } from '@/i18n/plain';
import { dateLanguage } from '@/lib/dateFormat';
/** Short relative time: "5m ago", "2h ago", "Yesterday", "3 days ago", "12 Dec". */
export function shortTime(iso: string, say: Say = inEnglish, now = Date.now()): string {
  const d = new Date(iso);
  const mins = Math.max(0, Math.round((now - d.getTime()) / 60000));
  if (mins < 1) return say('Just now');
  if (mins < 60) return say('{{number}}m ago', { number: mins });
  const hours = Math.round(mins / 60);
  if (hours < 24) return say('{{number}}h ago', { number: hours });
  const days = Math.floor(hours / 24);
  if (days < 2) return say('Yesterday');
  if (days < 7) return say('{{number}} days ago', { number: days });
  return d.toLocaleDateString(dateLanguage(), { day: 'numeric', month: 'short' });
}
