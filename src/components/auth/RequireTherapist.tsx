import { ReactNode, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { SplashScreen } from '@/components/SplashScreen';

/** Only approved therapists (or admins) may open the therapist console.
 * Falls back to the user's own approved application if the role hasn't loaded yet. */
export function RequireTherapist({ children }: { children: ReactNode }) {
  const { user, userRole, loading } = useAuth();
  const hasRole = userRole === 'therapist' || userRole === 'admin';
  const [approved, setApproved] = useState<boolean | null>(null);

  useEffect(() => {
    if (loading || !user || hasRole) return;
    let cancelled = false;
    supabase
      .from('therapist_applications')
      .select('id')
      .eq('user_id', user.id)
      .eq('status', 'approved')
      .limit(1)
      .then(({ data }) => { if (!cancelled) setApproved(!!data?.length); });
    return () => { cancelled = true; };
  }, [loading, user, hasRole]);

  if (loading) return <SplashScreen />;
  if (!user) return <Navigate to="/auth" replace />;
  if (hasRole) return <>{children}</>;
  if (approved === null) return <SplashScreen />;
  if (!approved) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
