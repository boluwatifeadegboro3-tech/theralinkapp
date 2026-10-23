import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface RealLifeItem { label: string; sentence: string; mentions: number; dates: string[]; kind: 'life' | 'theralink' }
export interface RealLifeInsights { patterns: RealLifeItem[]; goingWell: RealLifeItem[]; changing: RealLifeItem[]; helps: RealLifeItem[] }

/** Observations built server-side from the person's own words (check-ins, moments, reflections). */
export function useRealLifeInsights() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['real-life-insights', user?.id],
    enabled: !!user,
    staleTime: 10 * 60 * 1000,
    retry: false,
    queryFn: async (): Promise<RealLifeInsights | null> => {
      const { data, error } = await supabase.functions.invoke('progress-insights', { body: {} });
      if (error) return null;
      return (data?.insights as RealLifeInsights | null) ?? null;
    },
  });
}
