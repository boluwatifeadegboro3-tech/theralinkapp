import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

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

export function useTherapistSuggestions(userId?: string | null) {
  const [suggestions, setSuggestions] = useState<TherapistSuggestion[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('therapist_assignments')
      .select('*')
      .eq('client_id', userId)
      .not('suggestion_type', 'is', null)
      .in('status', ['pending', 'in_progress'])
      .order('created_at', { ascending: false })
      .limit(3);

    if (data && data.length) {
      const therapistIds = Array.from(new Set(data.map((d: any) => d.therapist_id)));
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id,nickname,public_display_name')
        .in('id', therapistIds);
      const nameMap = new Map(
        (profiles || []).map((p: any) => [p.id, p.public_display_name || p.nickname || 'your therapist'])
      );
      setSuggestions(
        data.map((d: any) => ({ ...d, therapist_name: nameMap.get(d.therapist_id) }))
      );
    } else {
      setSuggestions([]);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const markDone = useCallback(
    async (id: string) => {
      await supabase
        .from('therapist_assignments')
        .update({ status: 'completed', completed_at: new Date().toISOString() })
        .eq('id', id);
      setSuggestions((prev) => prev.filter((s) => s.id !== id));
    },
    []
  );

  return { suggestions, loading, markDone, reload: load };
}
