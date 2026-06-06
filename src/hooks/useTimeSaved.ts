import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function useTimeSaved(therapistId?: string | null) {
  const [secondsThisWeek, setSecondsThisWeek] = useState(0);
  const [breakdown, setBreakdown] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!therapistId) {
      setLoading(false);
      return;
    }
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    (async () => {
      const { data } = await supabase
        .from('time_saved_events')
        .select('source,seconds_saved')
        .eq('therapist_id', therapistId)
        .gte('created_at', weekAgo);

      const total = (data || []).reduce((a: number, b: any) => a + (b.seconds_saved || 0), 0);
      const bd: Record<string, number> = {};
      for (const r of (data || []) as any[]) {
        bd[r.source] = (bd[r.source] || 0) + r.seconds_saved;
      }
      setSecondsThisWeek(total);
      setBreakdown(bd);
      setLoading(false);
    })();
  }, [therapistId]);

  const hours = secondsThisWeek / 3600;
  return { secondsThisWeek, hours, breakdown, loading };
}

export async function logTimeSaved(
  therapistId: string,
  source:
    | 'note_draft'
    | 'digest_read'
    | 'assessment_autoscored'
    | 'suggestion_sent'
    | 'recap_generated'
    | 'soap_draft',
  seconds: number,
  referenceId?: string
) {
  try {
    await supabase.from('time_saved_events').insert({
      therapist_id: therapistId,
      source,
      seconds_saved: Math.max(0, Math.min(7200, Math.round(seconds))),
      reference_id: referenceId ?? null,
    });
  } catch {
    /* non-critical */
  }
}
