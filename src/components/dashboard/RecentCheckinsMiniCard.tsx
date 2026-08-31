import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';

interface CheckIn {
  id: string;
  mood_int: number;
  created_at: string | null;
  feeling_tags?: string[] | null;
  reflection_text?: string | null;
}

function moodEmoji(m: number) {
  if (m <= 3) return '😔';
  if (m <= 5) return '😐';
  if (m <= 7) return '🙂';
  if (m <= 9) return '😊';
  return '😄';
}

function relTime(iso: string) {
  const d = new Date(iso);
  if (isToday(d)) return `Today · ${format(d, 'h:mm a')}`;
  if (isYesterday(d)) return `Yesterday · ${format(d, 'h:mm a')}`;
  return format(d, 'MMM d · h:mm a');
}

function shortLabel(c: CheckIn): string {
  if (c.feeling_tags && c.feeling_tags.length) return c.feeling_tags[0];
  if (c.reflection_text) {
    const t = c.reflection_text.trim();
    return t.length > 32 ? t.slice(0, 32) + '…' : t;
  }
  return '.';
}

interface Props { checkIns: CheckIn[] }

export function RecentCheckinsMiniCard({ checkIns }: Props) {
  const recent = [...checkIns]
    .filter((c) => c.created_at)
    .sort((a, b) => +new Date(b.created_at!) - +new Date(a.created_at!))
    .slice(0, 3);

  return (
    <div className="rounded-[20px] bg-card border border-card-border p-5 flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>Recent check ins</p>
        <Link to="/journal" className="text-muted-foreground hover:text-primary transition-colors text-xs flex items-center gap-1" aria-label="Open Check-ins & Journal">
          Open journal <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {recent.length === 0 ? (
        <p className="text-sm text-muted-foreground">No check ins yet. Try logging one above.</p>
      ) : (
        <ul className="divide-y divide-border/60">
          {recent.map((c) => (
            <li key={c.id}>
              <Link
                to={`/history?tab=checkins&focus=${c.id}`}
                className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0 -mx-1 px-1 rounded-md hover:bg-muted/40 transition-colors"
                aria-label={`Open check-in from ${relTime(c.created_at!)}`}
              >
                <span className="text-lg leading-none">{moodEmoji(c.mood_int)}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-muted-foreground">{relTime(c.created_at!)}</p>
                  <p className="text-sm text-foreground truncate">{shortLabel(c)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
