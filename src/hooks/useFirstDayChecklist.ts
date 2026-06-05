import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export type ChecklistKey = 'check_in' | 'companion' | 'skill' | 'journal' | 'circle';

export interface ChecklistItem {
  key: ChecklistKey;
  label: string;
  description: string;
  to: string;
  done: boolean;
}

const CIRCLE_VISITED_KEY = 'theralink_circle_visited';
const DISMISSED_KEY = 'theralink_start_here_dismissed';

export function useFirstDayChecklist() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState<Record<ChecklistKey, boolean>>({
    check_in: false,
    companion: false,
    skill: false,
    journal: false,
    circle: false,
  });
  const [dismissed, setDismissedState] = useState(false);

  useEffect(() => {
    try { setDismissedState(localStorage.getItem(DISMISSED_KEY) === 'true'); } catch {}
  }, []);

  const refresh = useCallback(async () => {
    if (!user?.id) { setLoading(false); return; }
    setLoading(true);

    const sb = supabase as any;
    const [{ count: checkInCount }, { data: checkInsWithText }, { data: tools }] = await Promise.all([
      sb.from('check_ins').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      sb.from('check_ins').select('reflection_text, free_text').eq('user_id', user.id).limit(50),
      sb.from('user_tool_entries').select('tool_id').eq('user_id', user.id).limit(50),
    ]);

    const toolIds: string[] = (tools ?? []).map((t: any) => String(t.tool_id ?? ''));
    const hasCompanion = toolIds.some((id) => id.startsWith('companion'));
    const hasSkill = toolIds.some((id) => !id.startsWith('companion'));
    const hasJournal = (checkInsWithText ?? []).some(
      (r: any) => (r.reflection_text && r.reflection_text.trim().length > 0) || (r.free_text && r.free_text.trim().length > 0)
    );

    let circleVisited = false;
    try { circleVisited = localStorage.getItem(CIRCLE_VISITED_KEY) === 'true'; } catch {}

    setDone({
      check_in: (checkInCount ?? 0) > 0,
      companion: hasCompanion,
      skill: hasSkill,
      journal: (reflectionCount ?? 0) > 0,
      circle: circleVisited,
    });
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { refresh(); }, [refresh]);

  const items: ChecklistItem[] = [
    { key: 'check_in',  label: "Today's check-in",   description: 'Note how you are right now.',         to: '/check-in',   done: done.check_in },
    { key: 'companion', label: 'Meet a Companion',   description: 'A guided read for difficult feelings.', to: '/companions', done: done.companion },
    { key: 'skill',     label: 'Try a grounding skill', description: 'A 2-minute reset for the body.',    to: '/tools',      done: done.skill },
    { key: 'journal',   label: 'Write a journal entry', description: 'Get one thought out of your head.', to: '/journal',    done: done.journal },
    { key: 'circle',    label: 'Explore a Circle',   description: 'Find people on a similar path.',      to: '/circles',    done: done.circle },
  ];
  const completed = items.filter((i) => i.done).length;

  const dismiss = () => {
    try { localStorage.setItem(DISMISSED_KEY, 'true'); } catch {}
    setDismissedState(true);
  };

  return { items, completed, total: items.length, loading, dismissed, dismiss, refresh };
}

export function markCircleVisited() {
  try { localStorage.setItem(CIRCLE_VISITED_KEY, 'true'); } catch {}
}
