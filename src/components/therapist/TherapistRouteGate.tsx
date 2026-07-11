import { ReactNode, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { SplashScreen } from '@/components/SplashScreen';

/**
 * Atomic guard for every therapist-facing route.
 *
 * Blocks all rendering (branded splash only) until:
 *   1. Auth resolves
 *   2. User role is known
 *   3. therapist_applications.status has been fetched
 *
 * Then routes ONCE:
 *   - no application       → /become-therapist
 *   - status = pending     → /therapist-pending
 *   - status = rejected    → /therapist-pending (rejected panel)
 *   - status = approved &&
 *     onboarding_completed → renders {children}
 *   - status = approved &&
 *     !onboarding_completed→ /therapist/onboarding
 *
 * This is the single source of truth — child routes should NOT re-check
 * application status or navigate on mount. That eliminates the client-dashboard
 * flash during therapist onboarding.
 */
export function TherapistRouteGate({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { user, profile, userRole, loading: authLoading } = useAuth();
  const [resolved, setResolved] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/auth', { replace: true }); return; }
    if (userRole === null) return; // still loading role
    if (!profile) return;

    let cancelled = false;
    (async () => {
      if (userRole !== 'therapist' && userRole !== 'admin') {
        navigate('/dashboard', { replace: true });
        return;
      }
      const { data } = await supabase
        .from('therapist_applications')
        .select('status')
        .eq('user_id', user.id)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (cancelled) return;

      const status = data?.status;
      if (!status) { navigate('/become-therapist', { replace: true }); return; }
      if (status === 'pending' || status === 'rejected') {
        navigate('/therapist-pending', { replace: true });
        return;
      }
      if (status === 'approved') {
        if (!profile.onboarding_completed) {
          navigate('/therapist/onboarding', { replace: true });
          return;
        }
        setResolved(true);
      }
    })();
    return () => { cancelled = true; };
  }, [user, profile, userRole, authLoading, navigate]);

  if (!resolved) return <SplashScreen />;
  return <>{children}</>;
}
