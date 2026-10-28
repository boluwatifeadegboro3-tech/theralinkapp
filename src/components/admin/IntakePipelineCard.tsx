import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface PipelineStats {
  invited_total: number;
  invited_pending: number;
  invited_accepted: number;
  intake_started: number;
  intake_submitted: number;
  requests_pending: number;
  requests_accepted: number;
  requests_oldest_pending: string | null;
}

/** Admin-only overview of the client journey: invited → intake → request. Counts only. */
export function IntakePipelineCard() {
  const [stats, setStats] = useState<PipelineStats | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    (supabase.rpc as any)('admin_intake_pipeline_stats').then(({ data, error }: any) => {
      if (error) setError(true);
      else setStats(data as PipelineStats);
    });
  }, []);

  const oldestDays = stats?.requests_oldest_pending
    ? Math.floor((Date.now() - new Date(stats.requests_oldest_pending).getTime()) / 86_400_000)
    : null;

  const items = stats
    ? [
        { label: 'Clients invited', value: stats.invited_total, note: `${stats.invited_pending} waiting · ${stats.invited_accepted} joined` },
        { label: 'Intake started', value: stats.intake_started, note: `${stats.intake_submitted} submitted` },
        {
          label: 'Requests pending',
          value: stats.requests_pending,
          note: oldestDays !== null ? `Oldest waiting ${oldestDays} day${oldestDays === 1 ? '' : 's'}` : `${stats.requests_accepted} accepted so far`,
        },
      ]
    : [];

  return (
    <section className="rounded-xl border border-border bg-card p-5 mb-8">
      <h2 className="text-base font-semibold text-foreground">Client intake pipeline</h2>
      <p className="text-sm text-muted-foreground mb-4">From therapist invitation, to intake form, to a request the therapist reviews.</p>
      {error ? (
        <p className="text-sm text-muted-foreground">Couldn't load these numbers. Refresh to try again.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(stats ? items : [0, 1, 2]).map((item, i) =>
            typeof item === 'number' ? (
              <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
            ) : (
              <div key={item.label} className="rounded-lg bg-muted/50 p-4">
                <div className="text-2xl font-bold text-foreground">{item.value}</div>
                <div className="text-sm font-medium text-foreground">{item.label}</div>
                <div className="text-xs text-muted-foreground mt-1">{item.note}</div>
              </div>
            ),
          )}
        </div>
      )}
    </section>
  );
}
