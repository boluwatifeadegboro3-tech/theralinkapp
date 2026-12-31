import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { bounceBack, sleepMoodLink } from '@/lib/progressExtras';

/** Sleep beside mood, and getting over hard days, from the last six months. Either is null without enough behind it. */
export function useMoodOverTime() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['mood-over-time', user?.id],
    enabled: !!user,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const since = new Date(Date.now() - 180 * 86400000).toISOString();
      const { data, error } = await supabase.from('check_ins').select('created_at, mood_int, sleep_quality_int')
        .eq('user_id', user!.id).gte('created_at', since).order('created_at', { ascending: true }).limit(1000);
      if (error) throw error;
      return { sleep: sleepMoodLink(data ?? []), bounce: bounceBack(data ?? []) };
    },
  });
}
