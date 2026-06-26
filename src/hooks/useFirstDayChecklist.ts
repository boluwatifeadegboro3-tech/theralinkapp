import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { resolveFocusJourney } from '@/lib/focusJourney';

export type ChecklistKey = 'check_in' | 'skill' | 'journal' | 'circle';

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
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState<Record<ChecklistKey, boolean>>({
    check_in: false,
    skill: false,
    journal: false,
    circle: false,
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
    const [{ count: checkInCount }, { data: checkInsWithText }, { data: tools }] = await Promise.all([
      sb.from('check_ins').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      sb.from('check_ins').select('reflection_text, free_text').eq('user_id', user.id).limit(50),
      sb.from('user_tool_entries').select('tool_id, tool_type').eq('user_id', user.id).limit(50),
    ]);

    const rows: Array<{ tool_id: any; tool_type: any }> = (tools ?? []) as any[];
    // Skill counts as done if:
    //  - any tool entry has a non-companion tool_id, OR
    //  - any tool_type starts with `moment_` (grounding/spiral/etc) or `tool_`
    const hasSkill = rows.some((r) => {
      const id = String(r?.tool_id ?? '');
      const type = String(r?.tool_type ?? '');
      const idIsSkill = id.length > 0 && !id.startsWith('co-') && !id.startsWith('companion');
      const typeIsSkill = type.startsWith('moment_') || type.startsWith('tool_');
      return idIsSkill || typeIsSkill;
    });

    let skillLocalFlag = false;
    try { skillLocalFlag = localStorage.getItem('theralink_journey_skill_done') === 'true'; } catch {}

    const hasJournal = (checkInsWithText ?? []).some(
      (r: any) => (r.reflection_text && r.reflection_text.trim().length > 0) || (r.free_text && r.free_text.trim().length > 0)
    );

    let circleVisited = false;
    try { circleVisited = localStorage.getItem(CIRCLE_VISITED_KEY) === 'true'; } catch {}

    setDone({
      check_in: (checkInCount ?? 0) > 0,
      skill: hasSkill || skillLocalFlag,
      journal: hasJournal,
      circle: circleVisited,
    });
    setLoading(false);
  }, [user?.id]);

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
    { key: 'check_in',  label: "Complete your first check in",   description: 'Note how you are right now.',         to: '/check-in',     done: done.check_in },
    { key: 'skill',     label: journey.skill.label,              description: journey.skill.description,             to: journey.skill.route,     done: done.skill },
    { key: 'journal',   label: journey.journal.label,            description: journey.journal.description,           to: journey.journal.route,   done: done.journal },
    { key: 'circle',    label: journey.circle.label,             description: journey.circle.description,            to: journey.circle.route,    done: done.circle },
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
