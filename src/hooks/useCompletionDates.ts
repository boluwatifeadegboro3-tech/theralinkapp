import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/** Dates of finished steps over the last 30 days, for the weekly rhythm line. */
export function useCompletionDates() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['completion-dates', user?.id],
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async () => {
      const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
      const { data } = await supabase.from('action_completions').select('completed_at').eq('user_id', user!.id).gte('completed_at', since).limit(500);
      return (data ?? []).map((r) => r.completed_at as string);
    },
  });
}
