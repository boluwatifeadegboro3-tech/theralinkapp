import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { SplashScreen } from '@/components/SplashScreen';

/** Only approved therapists (or admins) may open the therapist console. */
export function RequireTherapist({ children }: { children: ReactNode }) {
  const { user, userRole, loading } = useAuth();
  if (loading) return <SplashScreen />;
  if (!user) return <Navigate to="/auth" replace />;
  if (userRole !== 'therapist' && userRole !== 'admin') {
    const intent = (useAuth as any) && null;
    void intent;
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}
