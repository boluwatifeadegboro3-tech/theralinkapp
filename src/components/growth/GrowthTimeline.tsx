import { useQuery } from '@tanstack/react-query';
import { format, formatDistanceToNowStrict, parseISO } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

const ACCENT = 'hsl(var(--sage))';
const INK = '#1a1a14';
const INK_SOFT = '#5a564e';
const MUTED = '#9e9889';

interface TimelineItem {
  id: string;
  at: string; // ISO
  kind: 'discovery' | 'streak' | 'spiral_calmed' | 'mood_lift' | 'fact';
  title: string;
  body?: string;
}

/**
 * Personal growth timeline: a chronological feed of meaningful moments —
 * Thera discoveries, calmed spirals, mood lifts, and important memory facts.
 * Read-only, evidence-based. Surfaced on the Growth page.
 */
export function GrowthTimeline({ days = 60 }: { days?: number }) {
  const { user } = useAuth();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['growth-timeline', user?.id, days],
    queryFn: async (): Promise<TimelineItem[]> => {
      if (!user) return [];
      const since = new Date(Date.now() - days * 86400_000).toISOString();

      const [discRes, spiralsRes, factsRes, checkinsRes] = await Promise.all([
        supabase.from('thera_discoveries')
          .select('id, body, kind, created_at')
          .eq('user_id', user.id)
          .eq('dismissed', false)
          .eq('user_marked_inaccurate', false)
          .gte('created_at', since)
          .order('created_at', { ascending: false }),
        supabase.from('spiral_sessions')
          .select('id, state_stabilised, created_at')
          .eq('user_id', user.id)
          .eq('state_stabilised', true)
          .gte('created_at', since)
          .order('created_at', { ascending: false }),
        supabase.from('user_memory_facts')
          .select('id, kind, subject, detail, last_seen_at, importance')
          .eq('user_id', user.id)
          .eq('user_forgotten', false)
          .gte('importance', 7)
          .gte('last_seen_at', since)
          .order('last_seen_at', { ascending: false })
          .limit(10),
        supabase.from('check_ins')
          .select('id, mood_int, created_at')
          .eq('user_id', user.id)
          .gte('created_at', since)
          .order('created_at', { ascending: true }),
      ]);

      const out: TimelineItem[] = [];

      for (const d of discRes.data ?? []) {
        out.push({
          id: `d-${d.id}`, at: d.created_at, kind: 'discovery',
          title: 'Thera noticed something', body: d.body,
        });
      }
      for (const s of spiralsRes.data ?? []) {
        out.push({
          id: `s-${s.id}`, at: s.created_at, kind: 'spiral_calmed',
          title: 'You calmed a spiral',
          body: 'You reached for a grounding tool when things felt loud.',
        });
      }
      for (const f of factsRes.data ?? []) {
        out.push({
          id: `f-${f.id}`, at: f.last_seen_at, kind: 'fact',
          title: `Something important: ${f.subject}`,
          body: f.detail ?? undefined,
        });
      }

      // Mood lift: any check-in that's ≥2 points above the rolling 7-day mean.
      const cis = (checkinsRes.data ?? []).filter((c) => c.mood_int != null);
      for (let i = 7; i < cis.length; i++) {
        const window = cis.slice(Math.max(0, i - 7), i);
        const mean = window.reduce((s, c) => s + (c.mood_int ?? 0), 0) / Math.max(1, window.length);
        if ((cis[i].mood_int ?? 0) - mean >= 2) {
          out.push({
            id: `m-${cis[i].id}`, at: cis[i].created_at, kind: 'mood_lift',
            title: 'A noticeably lighter day',
            body: `Mood ${cis[i].mood_int}/10. well above your recent average.`,
          });
        }
      }

      out.sort((a, b) => +new Date(b.at) - +new Date(a.at));
      return out.slice(0, 30);
    },
    enabled: !!user,
    staleTime: 60_000,
  });

  if (isLoading) {
    return (
      <div className="rounded-2xl p-5 animate-pulse" style={{ background: '#fff', border: '1px solid #ece9e0', height: 160 }} />
    );
  }
  if (items.length === 0) return null;

  return (
    <section className="rounded-2xl p-5" style={{ background: '#fff', border: '1px solid #ece9e0' }}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: ACCENT }}>
        Your growth timeline
      </p>
      <p className="text-[12px] mt-0.5 mb-4" style={{ color: INK_SOFT }}>
        Moments worth remembering from the past {days} days.
      </p>
      <ol className="relative space-y-4">
        <span
          aria-hidden="true"
          className="absolute left-[6px] top-1.5 bottom-1.5 w-px"
          style={{ background: 'linear-gradient(to bottom, rgba(74,124,106,0.35), rgba(74,124,106,0.05))' }}
        />
        {items.map((it) => (
          <li key={it.id} className="relative pl-6">
            <span
              aria-hidden="true"
              className="absolute left-0 top-1.5 w-3 h-3 rounded-full"
              style={{ background: '#fff', border: `2px solid ${ACCENT}` }}
            />
            <div className="flex items-baseline gap-2">
              <span className="text-[13px] font-medium" style={{ color: INK }}>{it.title}</span>
              <span className="text-[10px] uppercase tracking-wider" style={{ color: MUTED }}>
                {formatDistanceToNowStrict(parseISO(it.at), { addSuffix: true })}
              </span>
            </div>
            {it.body && (
              <p className="text-[13px] mt-0.5 leading-relaxed" style={{ color: INK_SOFT }}>{it.body}</p>
            )}
            <p className="text-[10px] mt-0.5" style={{ color: MUTED }}>
              {format(parseISO(it.at), 'EEE, MMM d')}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
