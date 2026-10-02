import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

const dismissKey = (userId: string) => `theralink_day14_recheck_dismissed:${userId}`;

export function useDay14Recheck() {
  const { user } = useAuth();
  const [show, setShow] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    if (typeof window !== 'undefined' && localStorage.getItem(dismissKey(user.id)) === '1') return;

    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id,created_at,focus_recheck_completed_at')
        .eq('id', user.id)
        .maybeSingle();
      if (!data) return;
      const ageDays =
        (Date.now() - new Date(data.created_at).getTime()) / (1000 * 60 * 60 * 24);
      if (ageDays >= 13 && ageDays <= 21 && !data.focus_recheck_completed_at) {
        setProfileId(data.id);
        setShow(true);
      }
    })();
  }, [user]);

  const dismiss = () => {
    setShow(false);
    if (typeof window !== 'undefined' && user) localStorage.setItem(dismissKey(user.id), '1');
  };

  const complete = async () => {
    if (profileId) {
      await supabase
        .from('profiles')
        .update({ focus_recheck_completed_at: new Date().toISOString() })
        .eq('id', profileId);
    }
    setShow(false);
  };

  return { show, dismiss, complete };
}
