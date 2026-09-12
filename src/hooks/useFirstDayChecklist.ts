import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { resolveFocusJourney } from '@/lib/focusJourney';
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
const DISMISSED_KEY = 'theralink_start_here_dismissed';
const CELEBRATED_KEY = 'theralink_first_journey_celebrated';
/** Durable key marking the whole card as finished with. */
const CARD_KEY = '__card__';

export const FIRST_JOURNEY_CLOSING = `This is only your starting point.

As you continue using Theralink, your check-ins and reflections help build a clearer picture of your wellbeing over time.

You'll be able to notice what's changing, recognise recurring patterns, see what helps, and reflect on your progress.

You don't have to figure everything out at once. Just keep checking in.`;

export function useFirstDayChecklist() {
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
  const [celebrated, setCelebratedState] = useState(false);

  useEffect(() => {
    try {
      // Local value is only a fast first paint; the server record below is
      // the source of truth and never comes back once set.
      setDismissedState(localStorage.getItem(DISMISSED_KEY) === 'true');
      setCelebratedState(localStorage.getItem(CELEBRATED_KEY) === 'true');
    } catch {}
  }, []);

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

    if (marks.has(CARD_KEY)) {
      setDismissedState(true);
      try { localStorage.setItem(DISMISSED_KEY, 'true'); } catch {}
    }

    setDone({
      focus_today: marks.has('focus_today'),
      tone: toneSet || marks.has('tone'),
      check_in: (checkInCount ?? 0) > 0,
      everyday: hasTool || marks.has('everyday') || marks.has('tool'),
    });
    setLoading(false);
  }, [user?.id, idsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { refresh(); }, [refresh]);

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

  const journey = resolveFocusJourney(ids);

  const items: ChecklistItem[] = [
    {
      key: 'focus_today',
      label: "Set today's focus",
      description:
        "Practical steps to settle what you told us is on your mind. Start at the top and work down.",
      to: '/dashboard#todays-focus',
      done: done.focus_today,
    },
    {
      key: 'tone',
      label: 'Set how Thera speaks to you',
      description: 'Choose the tone that feels right — gentle, direct, or somewhere between.',
      to: '/settings#tone',
      done: done.tone,
    },
    {
      key: 'check_in',
      label: 'Do your first check in',
      description:
        'A minute on how today is sitting with you. This is where your tracking and progress begin.',
      to: '/check-in',
      done: done.check_in,
    },
    {
      key: 'everyday',
      label: 'Go through Everyday support',
      description: 'Short, guided pieces for the moments between check-ins.',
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
    try { localStorage.setItem(DISMISSED_KEY, 'true'); } catch {}
    setDismissedState(true);
    void recordDismissal('first_journey', CARD_KEY, 'dismissed');
  };

  const markCelebrated = () => {
    try { localStorage.setItem(CELEBRATED_KEY, 'true'); } catch {}
    setCelebratedState(true);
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
    journey,
    celebrated,
    markCelebrated,
    closingMessage: FIRST_JOURNEY_CLOSING,
  };
}

export function markCircleVisited() {
  try { localStorage.setItem(CIRCLE_VISITED_KEY, 'true'); } catch {}
}
