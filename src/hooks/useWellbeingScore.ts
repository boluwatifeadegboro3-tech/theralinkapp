import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { dailyWellbeing, dayOffset } from '@/lib/wellbeing';

export function useWellbeingScore(clientId?: string) {
  const { user } = useAuth();
  const owner = clientId ?? user?.id;
  const qc = useQueryClient();
  useEffect(() => {
    const refresh = () => { void qc.invalidateQueries({ queryKey: ['wellbeing-score', owner] }); };
    window.addEventListener('theralink:check-in-saved', refresh);
    return () => window.removeEventListener('theralink:check-in-saved', refresh);
  }, [owner, qc]);
  return useQuery({
    queryKey: ['wellbeing-score', owner], enabled: !!user && !!owner, staleTime: 30000,
    queryFn: async () => {
      if (!owner) throw new Error('Sign in to see your wellbeing.');
      const today = new Date().toISOString().slice(0, 10);
      const rows: { created_at: string | null; wellbeing_inputs: unknown }[] = [];
      for (let offset = 0; ; offset += 1000) {
        const { data, error } = await supabase.from('check_ins')
          .select('created_at,wellbeing_inputs').eq('user_id', owner).eq('entry_type', 'check_in')
          .gte('created_at', `${dayOffset(today, -729)}T00:00:00Z`).lte('created_at', new Date().toISOString())
          .order('created_at', { ascending: true }).range(offset, offset + 999);
        if (error) throw new Error('Your wellbeing information could not be loaded. Please try again.');
        rows.push(...(data ?? []));
        if ((data?.length ?? 0) < 1000) break;
      }
      const { data: preferences, error: preferenceError } = clientId ? { data: null, error: null } : await supabase.from('user_preferences')
        .select('ai_features_enabled,ai_personalization_enabled').eq('user_id', owner).maybeSingle();
      return { today, days: dailyWellbeing(rows, today, 730), personalisation: !clientId && !preferenceError && preferences?.ai_features_enabled === true && preferences?.ai_personalization_enabled === true };
    },
  });
}