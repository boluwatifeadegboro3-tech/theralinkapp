import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type TherapistAppStatus = 'pending' | 'approved' | 'rejected' | 'revoked' | 'none' | 'error';

interface Result {
  status: TherapistAppStatus;
  rejectionReason: string | null;
  loading: boolean;
  refetch: () => Promise<void>;
}

/**
 * Returns the latest therapist_applications status for a given user.
 * Used to route applicants to /therapist-pending instead of the client onboarding/dashboard.
 */
export function useTherapistApplicationStatus(userId: string | null | undefined): Result {
  const [status, setStatus] = useState<TherapistAppStatus>('none');
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    if (!userId) {
      setStatus('none');
      setLoading(false);
      return;
    }
    try {
      const { data } = await supabase
        .from('therapist_applications')
        .select('status, rejection_reason, submitted_at')
        .eq('user_id', userId)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        setStatus((data.status as TherapistAppStatus) || 'pending');
        setRejectionReason(data.rejection_reason ?? null);
      } else {
        setStatus('none');
        setRejectionReason(null);
      }
    } catch (error) {
      // Never leave `loading` stuck true on a transient failure — the
      // caller (AuthenticatedRedirect) shows the splash screen while this
      // is loading, and an unhandled rejection here used to strand it there.
      // 'error' is distinct from 'none' (no application row found) so a
      // transient fetch failure is never mistaken for "never applied" —
      // callers that can afford to wait (e.g. TherapistPending) retry via
      // `refetch`; callers that can't (AuthenticatedRedirect's app-wide
      // splash) fall back to treating it the same as "status unknown yet".
      console.error('fetchStatus failed:', error);
      setStatus('error');
      setRejectionReason(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must show the loading state the instant userId changes, before the async fetch below starts
    setLoading(true);
    fetchStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return { status, rejectionReason, loading, refetch: fetchStatus };
}
