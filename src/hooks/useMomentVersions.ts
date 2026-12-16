import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { nextVersion, versionsFor, type HelpedAnswer } from '@/lib/momentVariants';

const storageKey = (userId: string, momentId: string) => `theralink:moment-versions:${userId}:${momentId}`;

function readStored(userId: string | undefined, momentId: string): number[] | null {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(storageKey(userId, momentId));
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) && parsed.every((n) => typeof n === 'number') ? parsed : null;
  } catch { return null; }
}

/**
 * Which version of each step to show on this visit, and how the last visit
 * went. Versions change every visit; a calming step that helped last time
 * is kept. Falls back to the original words when nothing is known.
 */
export function useMomentVersions(momentId: string, steps: { kind?: string }[], saved: number[] | null) {
  const { user } = useAuth();
  const [lastHelped, setLastHelped] = useState<HelpedAnswer | undefined>(undefined);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const timer = window.setTimeout(() => { if (!cancelled) setLastHelped((v) => (v === undefined ? null : v)); }, 1500);
    void supabase
      .from('check_ins')
      .select('helped_response')
      .eq('user_id', user.id)
      .eq('moment_type', momentId)
      .order('created_at', { ascending: false })
      .limit(1)
      .then(({ data }) => {
        if (cancelled) return;
        const answer = (data?.[0] as { helped_response?: string | null } | undefined)?.helped_response;
        setLastHelped(answer === 'better' || answer === 'same' || answer === 'worse' ? answer : null);
      }, () => { if (!cancelled) setLastHelped(null); });
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [user, momentId]);

  // Signed out: nothing to look up, so the original words show straight away.
  const helped = user ? lastHelped : null;
  const previous = useMemo(() => readStored(user?.id, momentId), [user?.id, momentId]);
  const ready = saved !== null || helped !== undefined;
  // Coming back to the same visit (e.g. after talking to Thera) is not a new visit.
  const [resumedVisit] = useState(() => saved !== null);

  const versions = useMemo(() => {
    if (saved) return saved;
    if (helped === undefined) return null;
    return steps.map((s, i) => nextVersion(previous?.[i] ?? null, versionsFor(momentId, i, s.kind), s.kind, helped));
  }, [saved, helped, steps, previous, momentId]);

  // Remember this visit's versions so the next visit moves on from them.
  useEffect(() => {
    if (!user || !versions || saved) return;
    try { localStorage.setItem(storageKey(user.id, momentId), JSON.stringify(versions)); } catch { /* optional */ }
  }, [user, momentId, versions, saved]);

  return { versions, ready, lastHelped: helped ?? null, isReturn: previous !== null && !resumedVisit };
}
