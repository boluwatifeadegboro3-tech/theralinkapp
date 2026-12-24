import { useSay } from '@/i18n/plain';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { flattenItemIds } from '@/lib/lifeExperiences';
import { buildPersonalRecommendations, personalizationAllowed, type PersonalRecommendation } from '@/lib/personalRecommendations';

export function usePersonalRecommendations() {
  const say = useSay();
  const { i18n } = useTranslation();
  const { user } = useAuth();
  return useQuery<PersonalRecommendation[]>({
    queryKey: ['personal-recommendations', user?.id, i18n.language],
    enabled: Boolean(user?.id),
    staleTime: 60_000,
    queryFn: async () => {
      if (!user) return [];
      const { data: preferences, error: preferencesError } = await supabase
        .from('user_preferences')
        .select('ai_features_enabled, ai_personalization_enabled')
        .eq('user_id', user.id)
        .maybeSingle();
      // A missing row uses the existing defaults; a failed consent read fails closed.
      if (preferencesError || !personalizationAllowed(preferences)) return [];

      const since = new Date();
      since.setDate(since.getDate() - 30);
      const [actionsRes, checkInsRes, profileRes, tracksRes] = await Promise.all([
        supabase.from('action_completions').select('action_title, route, found_helpful, completed_at')
          .eq('user_id', user.id).eq('found_helpful', true)
          .gte('completed_at', since.toISOString()).order('completed_at', { ascending: false }).limit(30),
        supabase.from('check_ins').select('created_at, sleep_quality_int, reflection_text, opening_answer, one_sentence')
          .eq('user_id', user.id).gte('created_at', since.toISOString())
          .order('created_at', { ascending: false }).limit(120),
        supabase.from('profiles').select('life_experiences').eq('id', user.id).maybeSingle(),
        supabase.from('tracks').select('id, name').order('name'),
      ]);

      return buildPersonalRecommendations({
        actions: actionsRes.data ?? [],
        checkIns: checkInsRes.data ?? [],
        focusAreas: flattenItemIds(profileRes.data?.life_experiences),
        tracks: tracksRes.data ?? [],
      }, say);
    },
  });
}
