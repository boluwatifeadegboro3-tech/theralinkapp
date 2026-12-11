import { X } from 'lucide-react';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface UnansweredStep { id: string; action_title: string }

const DISMISS_KEY = 'theralink:step-check-dismissed';

function dismissedIds(): string[] {
  try { return JSON.parse(localStorage.getItem(DISMISS_KEY) || '[]'); } catch { return []; }
}

/**
 * Closes the step loop: asks once whether a recently completed step helped.
 * The answer is saved on that step and used by tomorrow's plan
 * (generate-focus-plan avoids steps that didn't help and brings back ones
 * that did). "Not now" hides the question for that step on this device.
 */
export function YesterdayStepCheck() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const qc = useQueryClient();
  const [hidden, setHidden] = useState(false);
  const [thanks, setThanks] = useState(false);

  const { data: step } = useQuery({
    queryKey: ['unanswered-step', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<UnansweredStep | null> => {
      const since = new Date(Date.now() - 3 * 86400000).toISOString();
      const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
      const { data } = await supabase
        .from('action_completions')
        .select('id, action_title')
        .eq('user_id', user!.id)
        .is('found_helpful', null)
        .gte('completed_at', since)
        .lt('completed_at', startOfToday.toISOString())
        .order('completed_at', { ascending: false })
        .limit(5);
      const skip = new Set(dismissedIds());
      return ((data as UnansweredStep[] | null) ?? []).find((row) => row.action_title && !skip.has(row.id)) ?? null;
    },
  });

  if (hidden || !step) return null;

  const answer = async (helped: boolean | null) => {
    if (helped === null) {
      try { localStorage.setItem(DISMISS_KEY, JSON.stringify([...dismissedIds(), step.id].slice(-50))); } catch { /* optional */ }
      setHidden(true);
      return;
    }
    const { error } = await supabase.from('action_completions').update({ found_helpful: helped }).eq('id', step.id).eq('user_id', user!.id);
    if (error) return;
    setThanks(true);
    setTimeout(() => { setHidden(true); void qc.invalidateQueries({ queryKey: ['unanswered-step', user?.id] }); }, 1500);
  };

  return (
    <section aria-labelledby="step-check-heading" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[18px] border border-card-border bg-card px-4 py-3">
      {thanks ? (
        <p role="status" className="text-[13.5px] text-foreground">
          {t('stepCheck.thanks', "Thanks. Tomorrow's steps will take that into account.")}
        </p>
      ) : (
        <>
          <h2 id="step-check-heading" className="min-w-0 flex-1 text-[14px] font-medium text-foreground">
            {t('stepCheck.question', 'Did "{{title}}" help?', { title: step.action_title })}
          </h2>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => void answer(true)} className="min-h-9 rounded-full bg-forest px-3.5 text-[13px] font-semibold text-forest-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {t('stepCheck.yesShort', 'Yes')}
            </button>
            <button type="button" onClick={() => void answer(false)} className="min-h-9 rounded-full border border-card-border px-3.5 text-[13px] font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {t('stepCheck.no', 'Not really')}
            </button>
            <button type="button" onClick={() => void answer(null)} aria-label={t('stepCheck.notNow', 'Not now')} className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
