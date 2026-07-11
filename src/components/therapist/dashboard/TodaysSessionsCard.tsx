import { useEffect, useState } from 'react';
import { format, parseISO, startOfDay, endOfDay } from 'date-fns';
import { Video } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import type { Client } from '../types';

interface TodaysSessionsCardProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

interface SessionRow {
  id: string;
  scheduled_for: string;
  duration_minutes: number;
  therapist_client_id: string;
}

export function TodaysSessionsCard({ clients, onSelectClient }: TodaysSessionsCardProps) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const dayStart = startOfDay(new Date());
      const dayEnd = endOfDay(new Date());
      const { data } = await (supabase as any)
        .from('therapist_client_video_sessions')
        .select('id, scheduled_for, duration_minutes, therapist_client_id')
        .eq('status', 'scheduled')
        .gte('scheduled_for', dayStart.toISOString())
        .lte('scheduled_for', dayEnd.toISOString())
        .order('scheduled_for');
      if (!cancelled) {
        setSessions((data as SessionRow[]) || []);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  const lookupClient = (tcId: string) =>
    clients.find((c) => c.therapistClientId === tcId);

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground mb-4">Today's Sessions</h3>

      {loading ? (
        <div className="space-y-2">
          {[0, 1].map((i) => <div key={i} className="h-14 rounded-xl bg-muted animate-pulse" />)}
        </div>
      ) : sessions.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4 text-center">No sessions scheduled today.</p>
      ) : (
        <div className="space-y-2">
          {sessions.map((s) => {
            const c = lookupClient(s.therapist_client_id);
            const name = c?.profile.nickname || 'Client';
            const mood = c?.lastCheckIn?.mood_int;
            const stress = c?.lastCheckIn?.stress_int;
            return (
              <button
                key={s.id}
                onClick={() => c && onSelectClient(c)}
                disabled={!c}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-accent/40 transition-colors text-left disabled:opacity-60 disabled:cursor-default"
              >
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Video className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {format(parseISO(s.scheduled_for), 'h:mm a')} · {s.duration_minutes || 50} min
                  </p>
                </div>
                {mood !== undefined && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted font-medium tabular-nums">
                      M {mood}
                    </span>
                    {stress !== undefined && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted font-medium tabular-nums">
                        S {stress}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
