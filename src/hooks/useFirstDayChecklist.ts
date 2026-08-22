import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { resolveFocusJourney } from '@/lib/focusJourney';

export type ChecklistKey = 'tone' | 'reminder' | 'focus' | 'check_in' | 'tool';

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

export function useFirstDayChecklist() {
  const { user } = useAuth();
  const { ids } = useFocusAreas();
  const idsKey = (ids ?? []).join(',');
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState<Record<ChecklistKey, boolean>>({
    tone: false,
    reminder: false,
    focus: false,
    check_in: false,
    tool: false,
  });
  const [dismissed, setDismissedState] = useState(false);
  const [celebrated, setCelebratedState] = useState(false);

  useEffect(() => {
    try {
      setDismissedState(localStorage.getItem(DISMISSED_KEY) === 'true');
      setCelebratedState(localStorage.getItem(CELEBRATED_KEY) === 'true');
    } catch {}
  }, []);

  const refresh = useCallback(async () => {
    if (!user?.id) { setLoading(false); return; }
    setLoading(true);

    const sb = supabase as any;
    const [{ count: checkInCount }, { data: profile }, { data: prefs }, { data: tools }] = await Promise.all([
      sb.from('check_ins').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      sb.from('profiles').select('tone_preferences, pronouns').eq('id', user.id).maybeSingle(),
      sb.from('notification_preferences').select('push_self_reminders').eq('user_id', user.id).maybeSingle(),
      sb.from('user_tool_entries').select('tool_id, tool_type').eq('user_id', user.id).limit(20),
    ]);

    const tones = (profile as any)?.tone_preferences;
    const hasTone = (Array.isArray(tones) && tones.length > 0) || !!(profile as any)?.pronouns;
    const hasReminder = (prefs as any)?.push_self_reminders === true;
    const hasTool = ((tools ?? []) as any[]).length > 0;

    setDone({
      tone: hasTone,
      reminder: hasReminder,
      focus: idsKey.length > 0,
      check_in: (checkInCount ?? 0) > 0,
      tool: hasTool,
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
      key: 'tone',
      label: 'Set how Thera talks to you',
      description: 'Pick the tone and pronouns that feel right, so nothing lands wrong.',
      to: '/settings#tone',
      done: done.tone,
    },
    {
      key: 'reminder',
      label: 'Turn on a daily check in reminder',
      description: 'A quiet nudge each day is what lets Theralink track how you are over time.',
      to: '/settings/notifications',
      done: done.reminder,
    },
    {
      key: 'focus',
      label: "Set what you're carrying right now",
      description: 'Tell Theralink what you are working through so your day is shaped around it.',
      to: '/profile/focus-areas',
      done: done.focus,
    },
    {
      key: 'check_in',
      label: 'Do your first check in',
      description: 'A minute on how today is sitting with you. This is where progress starts.',
      to: '/check-in',
      done: done.check_in,
    },
    {
      key: 'tool',
      label: 'Try one exercise',
      description: 'Something short and practical you can use when things get heavy.',
      to: '/tools',
      done: done.tool,
    },
  ];
  const completed = items.filter((i) => i.done).length;

  const dismiss = () => {
    try { localStorage.setItem(DISMISSED_KEY, 'true'); } catch {}
    setDismissedState(true);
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
    refresh,
    journey,
    celebrated,
    markCelebrated,
  };
}

export function markCircleVisited() {
  try { localStorage.setItem(CIRCLE_VISITED_KEY, 'true'); } catch {}
}
