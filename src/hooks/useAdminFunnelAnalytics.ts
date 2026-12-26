import { useEffect, useState } from 'react';
import { subDays } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

export interface SignupSteps { visited: number; started: number; finished: number }
export interface FunnelEvent { event_name: string; event_data: unknown; anonymous_id: string | null; user_id: string | null }

const ROWS = 1000;
/** Enough for any period this page offers; past it the newest are counted. */
const MAX_READS = 40;

/** Counts people, not taps: someone who opens the page five times is one visitor. */
export function countSteps(events: FunnelEvent[]): SignupSteps {
  const seen = { visited: new Set<string>(), started: new Set<string>(), finished: new Set<string>() };
  for (const e of events) {
    const who = e.anonymous_id || e.user_id;
    if (!who) continue;
    if (e.event_name === 'signup_completed') seen.finished.add(who);
    else if (e.event_name === 'signup_started') seen.started.add(who);
    else if (e.event_name === 'page_view' && (e.event_data as { page_name?: string } | null)?.page_name === 'landing') seen.visited.add(who);
  }
  return { visited: seen.visited.size, started: seen.started.size, finished: seen.finished.size };
}

/** The three moments the app records between arriving and having an account. */
export function useAdminFunnelAnalytics(days: number) {
  const [state, setState] = useState<{ days: number; steps: SignupSteps } | null>(null);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();
  useEffect(() => {
    let live = true;
    void (async () => {
      const from = subDays(new Date(), days).toISOString();
      const events: FunnelEvent[] = [];
      // The database hands over a thousand rows at a time.
      for (let i = 0; i < MAX_READS && live; i += 1) {
        const { data, error } = await supabase.from('analytics_events')
          .select('event_name, event_data, anonymous_id, user_id')
          .in('event_name', ['page_view', 'signup_started', 'signup_completed'])
          .gte('created_at', from)
          .order('created_at', { ascending: false }).order('id')
          .range(i * ROWS, (i + 1) * ROWS - 1);
        if (error) throw error;
        events.push(...((data ?? []) as FunnelEvent[]));
        if ((data ?? []).length < ROWS) break;
      }
      if (live) { setFailed(false); setState({ days, steps: countSteps(events) }); }
    })().catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [days, attempt, setFailed]);
  return { steps: state?.days === days ? state.steps : null, failed, retry };
}
