import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

/** Use stored selections, not guesses from writing or mood. Shared by the card and ritual. */
export function useEveningFocusAreas() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['evening-focus-areas', user?.id],
    enabled: Boolean(user),
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase.from('profiles').select('life_experiences,custom_focus_areas').eq('id', user.id).single();
      if (error) throw error;
      return data;
    },
  });
}