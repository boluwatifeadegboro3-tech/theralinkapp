import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useTranslation } from 'react-i18next';
import { appLanguageOf } from '@/lib/languages';

export interface RealLifeSource { date: string; type: string; id: string }
export interface RealLifeItem { label: string; sentence: string; quote?: string; noticed?: string; mentions: number; dates: string[]; kind: 'life' | 'theralink'; sources?: RealLifeSource[] }
export interface RealLifeMonth { story: string; themes: string[]; steadierDays: string; harderDays: string; helpedMost: string[]; toCarryForward: string }
export interface RealLifeInsights { patterns: RealLifeItem[]; goingWell: RealLifeItem[]; changing: RealLifeItem[]; helps: RealLifeItem[]; month?: RealLifeMonth }

/** Abstract category names that say nothing about someone's real life. */
const GENERIC_LABEL = /^(current )?(emotional state|mood|feelings?|energy( levels?)?|emotional support|physical exhaustion|gratitude|stress( levels?)?|wellbeing|mental health|self[- ]care|sleep quality|anxiety|emotions?)$/i;
export const isGenericLabel = (label: string) => GENERIC_LABEL.test(label.trim());

/** Observations built server-side from the person's own words (check-ins, moments, reflections, Thera). */
export function useRealLifeInsights() {
  const { user } = useAuth();
  const language = appLanguageOf(useTranslation().i18n.language);
  return useQuery({
    queryKey: ['real-life-insights', user?.id, language],
    enabled: !!user,
    staleTime: 10 * 60 * 1000,
    retry: false,
    queryFn: async (): Promise<RealLifeInsights | null> => {
      const { data, error } = await supabase.functions.invoke('progress-insights', { body: { language } });
      if (error) {
        const status = (error as { context?: { status?: number } }).context?.status;
        if (status === 402 || status === 429) throw new Error('insights_paused');
        return null;
      }
      // The function answers normally when the AI balance has run out; the
      // reason tells Progress to show its "paused" note instead of an error.
      if (data?.reason === 'credits') throw new Error('insights_paused');
      return (data?.insights as RealLifeInsights | null) ?? null;
    },
  });
}
