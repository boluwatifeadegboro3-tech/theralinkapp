import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface LinkedTherapist {
  /** therapist_clients row id — used for chat and session requests. */
  id: string;
  therapistUserId: string;
}

/**
 * All active therapist connections for this user. A person can be connected
 * to several therapists, so this returns the full list; `therapistClientId`
 * is kept for existing callers and points at the first connection.
 */
export function useLinkedTherapist() {
  const { user } = useAuth();
  const [therapists, setTherapists] = useState<LinkedTherapist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- guard clause before kicking off the async fetch below, not derivable from render
      setTherapists([]);
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from('therapist_clients')
        .select('id, therapist_user_id, connected_at')
        .eq('client_user_id', user.id)
        .eq('status', 'active')
        .order('connected_at', { ascending: true });
      if (cancelled) return;
      setTherapists(
        ((data as any[]) ?? []).map((r) => ({ id: r.id, therapistUserId: r.therapist_user_id })),
      );
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  return {
    therapists,
    therapistClientId: therapists[0]?.id ?? null,
    hasTherapist: therapists.length > 0,
    loading,
  };
}
