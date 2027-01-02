import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { dateOfDay, type ProgressDay } from '@/lib/progressMonth';

export interface DayStory { story: string; before: { at: string; quote: string; line: string } | null }

/** Kept on the device and cleared on signing out, so a day opens at once and reads the same each time. */
export const DAY_STORY_KEY = 'theralink_day_story:';

/** What was saved that day; a new entry makes a new story. */
const stampOf = (day: ProgressDay) => [...day.entries, ...day.actions].map((x) => x.id).sort().join(',');

/** One day told back by Thera. Empty when AI is not allowed, there is little to tell, or it could not be written. */
export function useDayStory(key: string, day: ProgressDay | undefined) {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const language = i18n.language;
  const written = day?.entries.some((e) => e.turns?.length || e.words.trim().length >= 40) ?? false;
  const unsafe = day?.entries.some((e) => e.risk) ?? false;
  const stamp = day ? stampOf(day) : '';
  return useQuery<DayStory | null>({
    queryKey: ['day-story', user?.id, key, language, stamp],
    enabled: !!user && written && !unsafe,
    staleTime: Infinity,
    retry: false,
    queryFn: async () => {
      const store = `${DAY_STORY_KEY}${user!.id}:${key}:${language}`;
      try {
        const kept = JSON.parse(localStorage.getItem(store) ?? 'null') as (DayStory & { stamp: string }) | null;
        if (kept?.stamp === stamp && kept.story) return { story: kept.story, before: kept.before ?? null };
      } catch { /* written again below */ }
      const from = new Date(`${key}T00:00:00`);
      const next = dateOfDay(key);
      next.setDate(next.getDate() + 1);
      next.setHours(0, 0, 0, 0);
      const { data, error } = await supabase.functions.invoke('day-story', {
        body: { from: from.toISOString(), to: next.toISOString(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, language },
      });
      const told = data as DayStory | null;
      if (error || !told?.story) return null;
      try { localStorage.setItem(store, JSON.stringify({ ...told, stamp })); } catch { /* optional */ }
      return { story: told.story, before: told.before ?? null };
    },
  });
}
