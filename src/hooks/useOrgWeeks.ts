import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

export interface OrgWeek {
  week_start: string;
  active_members: number;
  check_ins: number;
  tools_completed: number;
}

/** Totals for each week, oldest first. The server gives totals only, never a person. */
export function useOrgWeeks(organizationId: string, weeks: number) {
  const [rows, setRows] = useState<OrgWeek[] | null>(null);
  /** The plan has ended, so the server no longer gives totals. */
  const [ended, setEnded] = useState(false);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();
  useEffect(() => {
    let live = true;
    (supabase as any).rpc('org_wellbeing_trend', { p_org_id: organizationId, p_weeks: weeks })
      .then(({ data, error }: { data: OrgWeek[] | null; error: { message?: string } | null }) => {
        if (!live) return;
        const over = !!error?.message?.includes('licence ended');
        setEnded(over);
        setFailed(!!error && !over);
        if (!error) setRows((data ?? []).slice().sort((a, b) => a.week_start.localeCompare(b.week_start)));
      });
    return () => { live = false; };
  }, [organizationId, weeks, attempt, setFailed]);
  return { rows, ended, failed, retry };
}
