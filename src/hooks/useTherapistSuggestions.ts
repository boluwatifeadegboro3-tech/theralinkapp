import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';

export interface TherapistSuggestion {
  id: string;
  therapist_id: string;
  client_id: string;
  title: string;
  instructions: string | null;
  suggestion_type: string | null;
  suggestion_target: string | null;
  personal_note: string | null;
  status: string;
  completed_at: string | null;
  created_at: string;
  therapist_name?: string;
}

/**
 * Cached via react-query so the two places this renders (the desktop right
 * rail and its <xl inline fallback — only one is ever visually shown, but
 * both are mounted in the DOM) share one fetch instead of firing it twice.
 */
export function useTherapistSuggestions(userId?: string | null) {
  const queryClient = useQueryClient();
  const queryKey = ['therapist-suggestions', userId];

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: async (): Promise<TherapistSuggestion[]> => {
      const { data } = await supabase
        .from('therapist_assignments')
        .select('*')
        .eq('client_id', userId!)
        .not('suggestion_type', 'is', null)
        .in('status', ['pending', 'in_progress'])
        .order('created_at', { ascending: false })
        .limit(3);

      if (!data || !data.length) return [];

      const therapistIds = Array.from(new Set(data.map((d: any) => d.therapist_id)));
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id,nickname,public_display_name')
        .in('id', therapistIds);
      const nameMap = new Map(
        (profiles || []).map((p: any) => [p.id, p.public_display_name || p.nickname || 'your therapist'])
      );
      return data.map((d: any) => ({ ...d, therapist_name: nameMap.get(d.therapist_id) }));
    },
    enabled: !!userId,
  });

  const markDoneMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('therapist_assignments')
        .update({ status: 'completed', completed_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
      return id;
    },
    onError: () => notifyChangeFailed(),
    onSuccess: (id) => {
      queryClient.setQueryData<TherapistSuggestion[]>(queryKey, (prev) =>
        (prev ?? []).filter((s) => s.id !== id)
      );
    },
  });

  return {
    suggestions: data ?? [],
    loading: isLoading,
    markDone: (id: string) => markDoneMutation.mutate(id),
    reload: () => queryClient.invalidateQueries({ queryKey }),
  };
}
