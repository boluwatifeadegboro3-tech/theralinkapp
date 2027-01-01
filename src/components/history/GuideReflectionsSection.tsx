import { useQuery } from '@tanstack/react-query';
import { LoadFailed } from '@/components/common/LoadFailed';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';
import { FIRST_WEEK_TITLES } from '@/config/firstWeekTitles';

interface Answer { question: string; answer: string }
interface Entry { guide_title?: string; answers?: Answer[] }

/** Saved "Make it yours" guide reflections, shown on History. */
export function GuideReflectionsSection() {
  const say = useSay();
  const { user } = useAuth();
  const { data = [], isError, refetch } = useQuery({
    queryKey: ['user-tool-entries', 'library_guide_reflection', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_tool_entries')
        .select('id, entry_data, created_at')
        .eq('user_id', user!.id)
        .eq('tool_type', 'library_guide_reflection')
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data ?? [];
    },
  });
  // "A week to get unstuck" was removed; what people wrote in it stays here.
  const week = useQuery({
    queryKey: ['first-week-notes', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: days, error } = await supabase
        .from('stability_sprint_progress')
        .select('id, day_number, reflection_notes, completed_at')
        .eq('user_id', user!.id)
        .order('day_number');
      if (error) throw error;
      return (days ?? []).filter((d) => d.reflection_notes?.trim());
    },
  });
  // The goal pages were removed too; the goal and what was written about it stay here.
  const goals = useQuery({
    queryKey: ['past-goal-notes', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: rows, error } = await supabase
        .from('wellbeing_goals')
        .select('id, statement, context, review_note, started_on')
        .eq('user_id', user!.id)
        .order('started_on', { ascending: false });
      if (error) throw error;
      return rows ?? [];
    },
  });
  if (isError || week.isError || goals.isError) return <LoadFailed onRetry={() => { void refetch(); void week.refetch(); void goals.refetch(); }} />;
  const written = week.data ?? [];
  const pastGoals = goals.data ?? [];
  if (!data.length && !written.length && !pastGoals.length) {
    return (
      <p className="font-display italic text-lg text-muted-foreground text-center py-12 px-4 leading-relaxed">
        {say('Reflections you write while reading a Library guide will appear here.')}
      </p>
    );
  }
  return (
    <>
    {data.length > 0 && <section aria-labelledby="guide-reflections-heading" className="mb-8">
      <h2 id="guide-reflections-heading" className="sr-only">{say('Guided reflections')}</h2>
      <ul className="space-y-3">
        {data.map((row) => {
          const e = (row.entry_data ?? {}) as Entry;
          return (
            <li key={row.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-medium text-foreground">{e.guide_title || say('Guide')}</p>
                <time className="text-xs text-muted-foreground" dateTime={row.created_at}>
                  {new Date(row.created_at).toLocaleDateString(dateLanguage())}
                </time>
              </div>
              <dl className="mt-2 space-y-2 text-sm">
                {(e.answers ?? []).map((a, i) => (
                  <div key={i}>
                    <dt className="text-muted-foreground">{a.question}</dt>
                    <dd className="text-foreground whitespace-pre-wrap">{a.answer}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </section>}
    {written.length > 0 && (
      <section aria-labelledby="first-week-heading" className="mb-8">
        <h2 id="first-week-heading" className="mb-3 text-base font-medium text-foreground">{say('A week to get unstuck')}</h2>
        <ul className="space-y-3">
          {written.map((day) => (
            <li key={day.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-medium text-foreground">{say(FIRST_WEEK_TITLES[day.day_number - 1] ?? 'A week to get unstuck')}</p>
                <time className="text-xs text-muted-foreground" dateTime={day.completed_at}>{new Date(day.completed_at).toLocaleDateString(dateLanguage())}</time>
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-foreground">{day.reflection_notes}</p>
            </li>
          ))}
        </ul>
      </section>
    )}
    {pastGoals.length > 0 && (
      <section aria-labelledby="past-goals-heading" className="mb-8">
        <h2 id="past-goals-heading" className="mb-3 text-base font-medium text-foreground">{say('Goals you set')}</h2>
        <ul className="space-y-3">
          {pastGoals.map((goal) => (
            <li key={goal.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="break-words font-medium text-foreground">{goal.statement}</p>
                <time className="shrink-0 text-xs text-muted-foreground" dateTime={goal.started_on}>{new Date(`${goal.started_on}T12:00:00`).toLocaleDateString(dateLanguage())}</time>
              </div>
              {[goal.context, goal.review_note].map((text, i) => text?.trim() && (
                <p key={i} className="mt-2 whitespace-pre-wrap break-words text-sm text-foreground">{text}</p>
              ))}
            </li>
          ))}
        </ul>
      </section>
    )}
    </>
  );
}
