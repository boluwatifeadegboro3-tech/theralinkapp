import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { formatFeelingTag, isSystemTag } from '@/lib/checkin/tagLabels';
import { historyEntryKind } from '@/lib/historyEntry';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { daysOfMonth, monthKeyOf, moveMonth, type MonthAction, type MonthEntry, type ProgressDay } from '@/lib/progressMonth';

export interface ProgressMonth { days: Map<string, ProgressDay>; actions: MonthAction[]; /** The month of the very first entry, or null when there is none. */ firstMonth: string | null }

/** The questions and answers kept with a check-in or a Moment. */
function turnsOf(notes: unknown): { question: string; answer: string }[] {
  const turns = (notes as { turns?: unknown } | null)?.turns;
  return (Array.isArray(turns) ? turns : []).filter((x): x is { question: string; answer: string } => typeof x?.question === 'string' && typeof x?.answer === 'string' && !!x.answer.trim());
}

/** One month of a person's own entries, for the Progress calendar. */
export function useProgressMonth(month: string) {
  const { user } = useAuth();
  const { t, i18n } = useTranslation(['dashboard', 'moments']);
  const userId = user?.id;
  return useQuery<ProgressMonth>({
    queryKey: ['progress-month', userId, month, i18n.language],
    enabled: !!userId,
    staleTime: 30_000,
    queryFn: async () => {
      const from = new Date(`${month}-01T00:00:00`).toISOString();
      const to = new Date(`${moveMonth(month, 1)}-01T00:00:00`).toISOString();
      const [entries, actions, first] = await Promise.all([
        supabase.from('check_ins').select('id, created_at, entry_type, mode, title, mood_int, feeling_tags, opening_answer, reflection_text, reflection, one_sentence, free_text, trigger_text, sleep_quality_int, moment_type, helped_response, additional_notes')
          .eq('user_id', userId!).gte('created_at', from).lt('created_at', to).order('created_at', { ascending: true }).limit(1000),
        supabase.from('action_completions').select('id, action_title, action_source, found_helpful, completed_at, route, response_text')
          .eq('user_id', userId!).gte('completed_at', from).lt('completed_at', to).order('completed_at', { ascending: true }).limit(1000),
        supabase.from('check_ins').select('created_at').eq('user_id', userId!).order('created_at', { ascending: true }).limit(1),
      ]);
      // An empty month and one that could not be read are different things.
      const error = entries.error ?? actions.error ?? first.error;
      if (error) throw error;
      const rows: MonthEntry[] = (entries.data ?? []).map((r) => {
        // A quick check-in stores the feelings that were tapped as text too; those are not something they wrote.
        const words = [r.opening_answer, r.reflection_text, r.reflection, r.one_sentence, r.mode === 'quick' ? null : r.free_text, r.trigger_text].find((x) => x?.trim())?.trim() ?? '';
        return {
          id: r.id,
          at: r.created_at,
          mood: typeof r.mood_int === 'number' ? r.mood_int : null,
          feelings: (r.feeling_tags ?? []).filter((tag) => !isSystemTag(tag)).map((tag) => formatFeelingTag(t, tag)),
          words,
          sleep: r.sleep_quality_int,
          risk: scanForCrisisLanguage([r.opening_answer, r.reflection_text, r.reflection, r.one_sentence, r.free_text, r.trigger_text].filter(Boolean).join('\n')).flagged,
          // A Moment is saved by its id; its name comes from the same list its own page uses.
          moment: historyEntryKind(r) === 'moment' ? r.title?.trim() || (r.moment_type ? t(`moments:labels.${r.moment_type}`, { defaultValue: r.moment_type.replace(/[_-]/g, ' ') }) : t('moments:chrome.label')) : null,
          kind: historyEntryKind(r),
          title: r.title,
          turns: turnsOf(r.additional_notes),
          trigger: r.trigger_text,
          after: r.helped_response,
        };
      });
      const done: MonthAction[] = (actions.data ?? []).map((a) => ({ id: a.id, at: a.completed_at, title: a.action_title ?? '', source: a.action_source, helped: a.found_helpful, route: a.route, said: a.response_text }));
      const start = first.data?.[0]?.created_at;
      return { days: daysOfMonth(rows, done), actions: done, firstMonth: start ? monthKeyOf(new Date(start)) : null };
    },
  });
}
