import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * Returns the id of the active therapist_clients row linking this user
 * to a therapist, if any. Used to route "Talk to your therapist" CTAs to
 * either /my-therapist (chat) or /therapists (find one).
 */
export function useLinkedTherapist() {
  const { user } = useAuth();
  const [therapistClientId, setTherapistClientId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setTherapistClientId(null);
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from('therapist_clients')
        .select('id')
        .eq('client_user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();
      if (cancelled) return;
      setTherapistClientId((data as any)?.id ?? null);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  return { therapistClientId, hasTherapist: !!therapistClientId, loading };
}
