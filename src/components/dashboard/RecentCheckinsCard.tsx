import { format } from 'date-fns';

interface CheckInItem {
  id: string;
  mood_int: number;
  created_at: string;
  feeling_tags?: string[] | null;
  reflection_text?: string | null;
}

interface RecentCheckinsCardProps {
  checkIns: CheckInItem[];
}

function moodInfo(mood: number) {
  if (mood <= 2) return { emoji: '😢', bg: 'bg-destructive/15', text: 'text-destructive' };
  if (mood <= 4) return { emoji: '😕', bg: 'bg-secondary/15', text: 'text-secondary' };
  if (mood <= 6) return { emoji: '😐', bg: 'bg-[hsl(var(--gold))]/15', text: 'text-[hsl(var(--gold))]' };
  if (mood <= 8) return { emoji: '🙂', bg: 'bg-primary/15', text: 'text-primary' };
  return { emoji: '😄', bg: 'bg-primary/25', text: 'text-primary' };
}

// Per-feeling colour map — palette is intentionally specific per design spec.
const TAG_COLOURS: Record<string, { bg: string; fg: string }> = {
  anxious:     { bg: '#fef3f2', fg: '#c0392b' },
  frustrated:  { bg: '#fef3f2', fg: '#c0392b' },
  angry:       { bg: '#fef3f2', fg: '#c0392b' },
  overwhelmed: { bg: '#fff5e6', fg: '#c07000' },
  stressed:    { bg: '#fff5e6', fg: '#c07000' },
  hopeful:     { bg: '#f0faf4', fg: '#1e7c4c' },
  calm:        { bg: '#f0faf4', fg: '#1e7c4c' },
  content:     { bg: '#f0faf4', fg: '#1e7c4c' },
  grateful:    { bg: '#f0f9ff', fg: '#0369a1' },
  lonely:      { bg: '#fdf4ff', fg: '#7e22ce' },
  sad:         { bg: '#eff6ff', fg: '#1d4ed8' },
  focused:     { bg: '#f0fdfa', fg: '#0f766e' },
  motivated:   { bg: '#f0fdfa', fg: '#0f766e' },
  tired:       { bg: '#f3f0fc', fg: '#6c3fc7' },
  exhausted:   { bg: '#f3f0fc', fg: '#6c3fc7' },
};

const TAG_FALLBACK = { bg: '#f1f1ee', fg: '#5a5a55' };

function tagStyle(tag: string) {
  const key = tag.trim().toLowerCase();
  return TAG_COLOURS[key] ?? TAG_FALLBACK;
}

export function RecentCheckinsCard({ checkIns }: RecentCheckinsCardProps) {
  // Most recent first, take 4
  const items = [...checkIns]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 4);

  return (
    <div className="rounded-[20px] bg-card border-[1.5px] border-card-border p-5">
      <p className="eyebrow mb-4">Recent check-ins</p>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground py-3">No check-ins yet — your first one will appear here.</p>
      ) : (
        <ul className="divide-y divide-card-border/70">
          {items.map((c) => {
            const m = moodInfo(c.mood_int);
            const date = new Date(c.created_at);
            return (
              <li key={c.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-base shrink-0 ${m.bg}`}>
                    {m.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-muted-foreground font-sans">
                        {format(date, 'MMM d')} · {format(date, 'h:mm a')}
                      </p>
                      <span className={`text-[11px] font-medium tabular-nums ${m.text}`}>
                        {c.mood_int}/10
                      </span>
                    </div>
                    {c.feeling_tags && c.feeling_tags.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {c.feeling_tags.slice(0, 4).map((tag) => {
                          const s = tagStyle(tag);
                          return (
                            <span
                              key={tag}
                              className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                              style={{ backgroundColor: s.bg, color: s.fg }}
                            >
                              {tag}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
                {c.reflection_text && (
                  <p
                    className="mt-2 text-xs italic text-muted-foreground line-clamp-2 leading-relaxed"
                    style={{ paddingLeft: 46 }}
                  >
                    "{c.reflection_text}"
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
