import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { signInDestination } from '@/lib/authDestination';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { SplashScreen } from '@/components/SplashScreen';
import { ErrorFallback } from '@/components/ErrorFallback';

/** Only approved therapists (or admins) may open the therapist console.
 * Falls back to the user's own approved application if the role hasn't loaded yet. */
export function RequireTherapist({ children }: { children: ReactNode }) {
  const { user, userRole, loading } = useAuth();
  const location = useLocation();
  const hasRole = userRole === 'therapist' || userRole === 'admin';
  const [result, setResult] = useState<{ userId: string; approved: boolean | null; failed: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (loading || !user || hasRole) return;
    let cancelled = false;
    const userId = user.id;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- shows a loading state before kicking off the async approval check below, not derivable from render
    setResult({ userId, approved: null, failed: false });
    const timer = window.setTimeout(() => {
      if (!cancelled) setResult({ userId, approved: null, failed: true });
    }, 8000);
    Promise.resolve(supabase
      .from('therapist_applications')
      .select('id')
      .eq('user_id', user.id)
      .eq('status', 'approved')
      .limit(1)
      ).then(({ data, error }) => {
        if (!cancelled) setResult({ userId, approved: error ? null : !!data?.length, failed: !!error });
      }).catch(() => {
        if (!cancelled) setResult({ userId, approved: null, failed: true });
      }).finally(() => window.clearTimeout(timer));
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [loading, user?.id, hasRole, attempt]);

  if (loading) return <SplashScreen />;
  if (!user) return <Navigate to={signInDestination(location)} replace />;
  if (hasRole) return <>{children}</>;
  if (result?.userId !== user.id) return <SplashScreen />;
  if (result.failed) return <ErrorFallback onRetry={() => setAttempt((value) => value + 1)} />;
  if (result.approved === null) return <SplashScreen />;
  // Not approved (pending/rejected/revoked/none) — /therapist-pending already
  // knows how to disambiguate by status and will bounce a genuinely-'none'
  // user onward to /dashboard itself, so this isn't a loop.
  if (!result.approved) return <Navigate to="/therapist-pending" replace />;
  return <>{children}</>;
}
