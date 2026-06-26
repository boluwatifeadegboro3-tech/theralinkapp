import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface SessionContinuity {
  sessionId: string;
  scheduledFor: string;
  therapistName: string | null;
  checkInCount7d: number;
  moodAvg7d: number | null;
  topTag: string | null;
  completedSuggestions: number;
}

/**
 * Returns a one-time continuity payload for the client's next scheduled video
 * session in the next 24h. Computed client-side from latest 7 days of activity.
 */
export function useSessionContinuity(userId?: string | null) {
  const [data, setData] = useState<SessionContinuity | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    // 1. Find the user's therapist_clients row (active link).
    const { data: tcRows } = await supabase
      .from('therapist_clients')
      .select('id, therapist_user_id')
      .eq('client_user_id', userId)
      .eq('status', 'active')
      .limit(5);

    const tcIds = (tcRows || []).map((r) => r.id);
    if (tcIds.length === 0) {
      setLoading(false);
      return;
    }

    // 2. Next scheduled session within 24h.
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    const { data: sessRows } = await supabase
      .from('therapist_client_video_sessions')
      .select('id, scheduled_for, therapist_client_id, status')
      .in('therapist_client_id', tcIds)
      .gte('scheduled_for', now.toISOString())
      .lte('scheduled_for', in24h)
      .eq('status', 'scheduled')
      .order('scheduled_for', { ascending: true })
      .limit(1);

    const session = sessRows?.[0];
    if (!session) {
      setLoading(false);
      return;
    }

    const matchingTc = (tcRows || []).find((r) => r.id === session.therapist_client_id);
    const therapistUserId = matchingTc?.therapist_user_id;

    // 3. Pull therapist nickname, last 7d check ins, completed suggestions in parallel.
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const [therapistRes, ciRes, suggRes] = await Promise.all([
      therapistUserId
        ? supabase.from('profiles').select('nickname').eq('id', therapistUserId).maybeSingle()
        : Promise.resolve({ data: null } as { data: { nickname: string | null } | null }),
      supabase
        .from('check_ins')
        .select('mood_int, feeling_tags')
        .eq('user_id', userId)
        .gte('created_at', sevenDaysAgo),
      supabase
        .from('therapist_assignments')
        .select('id, status, suggestion_type')
        .eq('client_id', userId)
        .not('suggestion_type', 'is', null)
        .eq('status', 'completed')
        .gte('completed_at', sevenDaysAgo),
    ]);

    const checkIns = (ciRes.data || []) as { mood_int: number | null; feeling_tags: string[] | null }[];
    const moods = checkIns.map((c) => c.mood_int).filter((m): m is number => typeof m === 'number');
    const moodAvg = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : null;

    const tagFreq = new Map<string, number>();
    for (const ci of checkIns) {
      for (const t of ci.feeling_tags || []) {
        tagFreq.set(t, (tagFreq.get(t) || 0) + 1);
      }
    }
    let topTag: string | null = null;
    let topTagCount = 0;
    for (const [t, n] of tagFreq) {
      if (n > topTagCount) {
        topTag = t;
        topTagCount = n;
      }
    }

    setData({
      sessionId: session.id,
      scheduledFor: session.scheduled_for,
      therapistName: therapistRes?.data?.nickname ?? null,
      checkInCount7d: checkIns.length,
      moodAvg7d: moodAvg,
      topTag,
      completedSuggestions: (suggRes.data || []).length,
    });
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const dismiss = useCallback(() => {
    if (!data) return;
    try {
      localStorage.setItem(`continuity-dismissed-${data.sessionId}`, '1');
    } catch { /* noop */ }
    setData(null);
  }, [data]);

  const isDismissed = (() => {
    if (!data) return false;
    try {
      return localStorage.getItem(`continuity-dismissed-${data.sessionId}`) === '1';
    } catch {
      return false;
    }
  })();

  return { data: isDismissed ? null : data, loading, dismiss, reload: load };
}
