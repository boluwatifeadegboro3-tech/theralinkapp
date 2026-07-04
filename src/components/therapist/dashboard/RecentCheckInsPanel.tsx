import { useEffect, useMemo, useState } from 'react';
import { format, formatDistanceToNow, subDays, differenceInCalendarDays } from 'date-fns';
import { ChevronRight, TrendingUp, TrendingDown, Flame, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { formatFeelingTagWithEmoji } from '@/lib/checkin/tagLabels';
import type { Client } from '../types';

interface Row {
  id: string;
  clientId: string;
  clientName: string;
  mood: number | null;
  stress: number | null;
  tags: string[];
  created_at: string;
  is_shared: boolean;
}

interface Props {
  clients: Client[];
  onSelectClient?: (clientId: string) => void;
}

export function RecentCheckInsPanel({ clients, onSelectClient }: Props) {
  const { user } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || clients.length === 0) { setRows([]); return; }
    let cancelled = false;
    (async () => {
      const internal = clients.filter(c => !c.is_external && c.client_user_id);
      if (!internal.length) return;

      // The RPC already enforces is_shared_with_therapist = true and audits access.
      const results = await Promise.all(
        internal.slice(0, 20).map(c =>
          supabase.rpc('get_client_checkins_for_therapist', {
            p_therapist_id: user.id,
            p_client_id: c.client_user_id!,
            p_limit: 14,
          }).then(r => ({ client: c, data: (r.data as any[]) || [] }))
        )
      );
      if (cancelled) return;

      const flat: Row[] = [];
      results.forEach(({ client, data }) => {
        data.forEach((ci) => {
          flat.push({
            id: ci.id,
            clientId: client.client_user_id!,
            clientName: client.display_name || client.name || 'Client',
            mood: ci.mood_int,
            stress: ci.stress_int,
            tags: ci.feeling_tags || [],
            created_at: ci.created_at,
            is_shared: true, // RPC only returns shared entries
          });
        });
      });
      flat.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
      setRows(flat);
    })();
    return () => { cancelled = true; };
  }, [user, clients]);

  const trends = useMemo(() => {
    const now = new Date();
    const sevenAgo = subDays(now, 7);
    const fourteenAgo = subDays(now, 14);
    const current: number[] = [];
    const prev: number[] = [];
    const days = new Set<string>();
    let lastAt: Date | null = null;
    rows.forEach(r => {
      const d = new Date(r.created_at);
      if (!lastAt || d > lastAt) lastAt = d;
      if (r.mood != null) {
        if (d >= sevenAgo) current.push(r.mood);
        else if (d >= fourteenAgo) prev.push(r.mood);
      }
      if (d >= sevenAgo) days.add(d.toISOString().slice(0, 10));
    });
    const avg = (a: number[]) => a.length ? a.reduce((s, n) => s + n, 0) / a.length : null;
    const cur = avg(current);
    const pv = avg(prev);
    const delta = cur != null && pv != null ? +(cur - pv).toFixed(1) : null;
    const daysSince = lastAt ? differenceInCalendarDays(now, lastAt) : null;
    return { delta, streakDays: days.size, daysSince };
  }, [rows]);

  const visible = rows.slice(0, 5);

  return (
    <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Recent Check-ins</h3>
        <span className="text-xs text-muted-foreground">Shared with you</span>
      </div>

      {/* Trend strip */}
      {rows.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {trends.delta != null && Math.abs(trends.delta) >= 0.2 && (
            <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
              trends.delta > 0 ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'
            }`}>
              {trends.delta > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              Mood {trends.delta > 0 ? '+' : ''}{trends.delta} vs prior week
            </span>
          )}
          {trends.streakDays >= 3 && (
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-700">
              <Flame className="h-3 w-3" /> {trends.streakDays} days active this week
            </span>
          )}
          {trends.daysSince != null && trends.daysSince >= 3 && (
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="h-3 w-3" /> No check-in for {trends.daysSince} days
            </span>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="text-center py-6 text-xs text-muted-foreground">
          No shared check-ins yet. Clients choose per entry what they share.
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {visible.map((r) => {
            const primaryTag = r.tags[0];
            const expanded = expandedId === r.id;
            return (
              <li key={r.id} className="py-2.5">
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : r.id)}
                  className="w-full text-left flex items-start gap-2 hover:bg-accent/40 rounded-md px-1 py-1 transition"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-foreground truncate">{r.clientName}</span>
                      <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700">
                        <Eye className="h-2.5 w-2.5" /> Shared
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2 flex-wrap">
                      <span>{format(new Date(r.created_at), 'MMM d, h:mm a')}</span>
                      {r.mood != null && <span>· Mood {r.mood}/10</span>}
                      {r.stress != null && <span>· Stress {r.stress}/10</span>}
                    </div>
                    {primaryTag && (
                      <div className="text-xs mt-1 text-foreground/80">{formatFeelingTagWithEmoji(primaryTag)}</div>
                    )}
                  </div>
                  <ChevronRight className={`h-4 w-4 text-muted-foreground shrink-0 transition ${expanded ? 'rotate-90' : ''}`} />
                </button>
                {expanded && (
                  <div className="mt-2 pl-1 space-y-2 text-xs text-muted-foreground">
                    {r.tags.length > 1 && (
                      <div className="flex flex-wrap gap-1">
                        {r.tags.map(t => (
                          <span key={t} className="px-2 py-0.5 rounded-full bg-muted text-foreground/70 text-[11px]">
                            {formatFeelingTagWithEmoji(t)}
                          </span>
                        ))}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onSelectClient?.(r.clientId); }}
                      className="text-primary hover:underline text-xs"
                    >
                      Open {r.clientName}'s profile →
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
