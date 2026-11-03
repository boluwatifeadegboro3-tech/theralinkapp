import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { loadDismissedKeys, recordDismissal } from '@/lib/dismissals';

export type ChecklistKey = 'focus_today' | 'tone' | 'check_in' | 'everyday';

export interface ChecklistItem {
  key: ChecklistKey;
  label: string;
  description: string;
  to: string;
  done: boolean;
}

const CIRCLE_VISITED_KEY = 'theralink_circle_visited';
const dismissedKey = (userId: string) => `theralink_start_here_dismissed:${userId}`;
/** Durable key marking the whole card as finished with. */
const CARD_KEY = '__card__';

export function useFirstDayChecklist() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { ids } = useFocusAreas();
  const idsKey = (ids ?? []).join(',');
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState<Record<ChecklistKey, boolean>>({
    focus_today: false,
    tone: false,
    check_in: false,
    everyday: false,
  });
  const [dismissed, setDismissedState] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    try {
      // Local value is only a fast first paint; the server record below is
      // the source of truth and never comes back once set.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage, an external system, not derivable during render
      setDismissedState(localStorage.getItem(dismissedKey(user.id)) === 'true');
    } catch {}
  }, [user?.id]);

  const refresh = useCallback(async () => {
    if (!user?.id) { setLoading(false); return; }
    setLoading(true);

    const sb = supabase as any;
    const [{ count: checkInCount }, { data: tools }, { data: prof }, marks] = await Promise.all([
      sb.from('check_ins').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      sb.from('user_tool_entries').select('tool_type').eq('user_id', user.id).limit(20),
      sb.from('profiles').select('tone_preferences').eq('id', user.id).maybeSingle(),
      loadDismissedKeys('first_journey'),
    ]);

    const hasTool = ((tools ?? []) as any[]).length > 0;
    const toneSet = Array.isArray(prof?.tone_preferences) && prof.tone_preferences.length > 0;

    setDismissedState(marks.has(CARD_KEY));
    try {
      if (marks.has(CARD_KEY)) localStorage.setItem(dismissedKey(user.id), 'true');
      else localStorage.removeItem(dismissedKey(user.id));
    } catch {}

    setDone({
      focus_today: marks.has('focus_today'),
      tone: toneSet || marks.has('tone'),
      check_in: (checkInCount ?? 0) > 0,
      everyday: hasTool || marks.has('everyday') || marks.has('tool'),
    });
    setLoading(false);
  }, [user?.id, idsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside refresh run after its awaited Supabase calls resolve, not synchronously in this effect
    refresh();
  }, [refresh]);

  // Re-check completion when the tab/window regains focus so steps mark off
  // after the user returns from completing an action.
  useEffect(() => {
    const onFocus = () => { refresh(); };
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  const items: ChecklistItem[] = [
    {
      key: 'focus_today',
      label: t('firstJourneyCard.checklist.focusToday.label'),
      description: t('firstJourneyCard.checklist.focusToday.description'),
      to: '/dashboard#todays-focus',
      done: done.focus_today,
    },
    {
      key: 'tone',
      label: t('firstJourneyCard.checklist.tone.label'),
      description: t('firstJourneyCard.checklist.tone.description'),
      to: '/settings#tone',
      done: done.tone,
    },
    {
      key: 'check_in',
      label: t('firstJourneyCard.checklist.checkIn.label'),
      description: t('firstJourneyCard.checklist.checkIn.description'),
      to: '/check-in',
      done: done.check_in,
    },
    {
      key: 'everyday',
      label: t('firstJourneyCard.checklist.everyday.label'),
      description: t('firstJourneyCard.checklist.everyday.description'),
      to: '/dashboard#everyday-support',
      done: done.everyday,
    },
  ];
  const completed = items.filter((i) => i.done).length;

  /** Mark a step as attended to, durably. */
  const markStep = (key: ChecklistKey) => {
    setDone((prev) => ({ ...prev, [key]: true }));
    void recordDismissal('first_journey', key, 'completed');
  };

  const dismiss = () => {
    try { if (user?.id) localStorage.setItem(dismissedKey(user.id), 'true'); } catch {}
    setDismissedState(true);
    void recordDismissal('first_journey', CARD_KEY, 'dismissed');
  };

  return {
    items,
    completed,
    total: items.length,
    loading,
    dismissed,
    dismiss,
    markStep,
    refresh,
  };
}

export function markCircleVisited() {
  try { localStorage.setItem(CIRCLE_VISITED_KEY, 'true'); } catch {}
}
