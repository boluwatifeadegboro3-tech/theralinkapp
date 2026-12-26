import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface NextSession { scheduledFor: string; therapistName: string | null }

/** The soonest booked session with any connected therapist, or null. */
export function useNextSession(): NextSession | null {
  const { user } = useAuth();
  const [session, setSession] = useState<NextSession | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data: conn } = await supabase
        .from('therapist_clients')
        .select('id, therapist_user_id')
        .eq('client_user_id', user.id)
        .eq('status', 'active')
        .limit(5);
      if (!conn?.length) return;
      const { data: next } = await supabase
        .from('therapist_client_video_sessions')
        .select('scheduled_for, therapist_client_id')
        .in('therapist_client_id', conn.map((c) => c.id))
        .eq('status', 'scheduled')
        .gte('scheduled_for', new Date().toISOString())
        .order('scheduled_for', { ascending: true })
        .limit(1);
      if (!next?.length) return;
      const therapistId = conn.find((c) => c.id === next[0].therapist_client_id)?.therapist_user_id;
      const { data: prof } = therapistId
        ? await supabase.from('therapist_profiles_public').select('nickname').eq('id', therapistId).maybeSingle()
        : { data: null };
      if (!cancelled) setSession({ scheduledFor: next[0].scheduled_for, therapistName: prof?.nickname ?? null });
    })();
    return () => { cancelled = true; };
  }, [user]);

  return session;
}
