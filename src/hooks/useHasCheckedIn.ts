import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Whether this person has ever checked in. `null` while unknown or when the
 * read fails, so a failed read never shows a new-person prompt to someone
 * who has used the app for months.
 */
export function useHasCheckedIn(userId: string | null | undefined): boolean | null {
  const [has, setHas] = useState<boolean | null>(null);
  useEffect(() => {
    if (!userId) return;
    let active = true;
    supabase
      .from('check_ins')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .then(({ count, error }) => {
        if (active && !error) setHas((count ?? 0) > 0);
      });
    return () => { active = false; };
  }, [userId]);
  return has;
}
