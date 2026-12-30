import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

const NEW_FOR_DAYS = 30;

/**
 * Opens the welcome screen once, the first time a newly approved therapist
 * arrives at the plain console address. The profile is claimed before anything
 * shows, so it never appears twice, on another device either; people approved
 * long ago are only marked. If anything cannot be read, the console opens as
 * usual. Returns true while it is deciding.
 */
export function useWelcomeOnce(): boolean {
  const { user, profile, userRole } = useAuth();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [bare] = useState(pathname === '/therapist' && !search);
  const [decided, setDecided] = useState(false);
  const userId = user?.id;
  const seenAt = (profile as { therapist_welcome_seen_at?: string | null } | null)?.therapist_welcome_seen_at;
  const due = bare && !decided && !!userId && userRole === 'therapist' && seenAt === null;

  useEffect(() => {
    if (!due || !userId) return;
    let live = true;
    // The console never waits long for this.
    const timer = window.setTimeout(() => { live = false; setDecided(true); }, 4000);
    void (async () => {
      const { data: application, error } = await supabase.from('therapist_applications')
        .select('reviewed_at').eq('user_id', userId).eq('status', 'approved')
        .order('reviewed_at', { ascending: false }).limit(1).maybeSingle();
      if (!live || error) return;
      const { data: claimed, error: claimError } = await supabase.from('profiles')
        .update({ therapist_welcome_seen_at: new Date().toISOString() })
        .eq('id', userId).is('therapist_welcome_seen_at', null).select('id');
      if (!live || claimError || !claimed?.length) return;
      const approvedAt = application?.reviewed_at ? new Date(application.reviewed_at).getTime() : 0;
      if (Date.now() - approvedAt < NEW_FOR_DAYS * 86_400_000) navigate('/therapist/welcome', { replace: true });
    })().catch(() => { /* the console opens as usual */ }).finally(() => {
      window.clearTimeout(timer);
      if (live) setDecided(true);
    });
    return () => { live = false; window.clearTimeout(timer); };
  }, [due, userId, navigate]);

  return due;
}
