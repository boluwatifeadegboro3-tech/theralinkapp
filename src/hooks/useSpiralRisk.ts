import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface SpiralRiskSignal {
  level: 'low' | 'watch' | 'elevated';
  score: number; // 0-100
  reasons: string[];
  // A soft, Thera-initiated suggestion the UI can surface.
  suggestion: {
    title: string;
    body: string;
    cta: string;
    to: string;
  } | null;
}

/**
 * Phase 3 — Predict spirals before they happen.
 *
 * Reads from data already in the DB (no new edge function):
 *  - user_intelligence_profile (14-day trends)
 *  - check_ins (last 7d mood/stress/sleep)
 *  - spiral_sessions (recency + frequency)
 *
 * Returns a soft risk signal. Intentionally conservative — we want a gentle
 * Thera-initiated nudge, never alarm.
 */
export function useSpiralRisk(): { signal: SpiralRiskSignal | null; loading: boolean } {
  const { user } = useAuth();
  const [signal, setSignal] = useState<SpiralRiskSignal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    let cancelled = false;
    (async () => {
      setLoading(true);
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();

      const [profileRes, checkRes, spiralRes] = await Promise.all([
        supabase
          .from('user_intelligence_profile' as any)
          .select('mood_trend_14d, stress_trend_14d, sleep_trend_14d, struggle_windows, preferred_coping')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('check_ins')
          .select('mood_int, stress_int, sleep_quality_int, created_at')
          .eq('user_id', user.id)
          .gte('created_at', sevenDaysAgo)
          .order('created_at', { ascending: false })
          .limit(20),
        supabase
          .from('spiral_sessions')
          .select('started_at, looped_back')
          .eq('user_id', user.id)
          .gte('started_at', fourteenDaysAgo)
          .order('started_at', { ascending: false }),
      ]);

      if (cancelled) return;

      const profile: any = profileRes.data ?? {};
      const checkIns: any[] = (checkRes.data as any) ?? [];
      const spirals: any[] = (spiralRes.data as any) ?? [];

      const reasons: string[] = [];
      let score = 0;

      // Signal 1: recent spirals in last 7d
      const recentSpirals = spirals.filter(s => new Date(s.started_at) >= new Date(sevenDaysAgo));
      if (recentSpirals.length >= 3) { score += 35; reasons.push('frequent grounding sessions this week'); }
      else if (recentSpirals.length === 2) { score += 18; reasons.push('two grounding sessions this week'); }

      // Signal 2: declining mood trend
      if (profile.mood_trend_14d === 'declining') { score += 20; reasons.push('mood trending lower'); }
      if (profile.stress_trend_14d === 'rising') { score += 18; reasons.push('stress trending up'); }
      if (profile.sleep_trend_14d === 'declining') { score += 12; reasons.push('sleep has been lighter'); }

      // Signal 3: last check-in below baseline
      const last = checkIns[0];
      if (last) {
        if (typeof last.mood_int === 'number' && last.mood_int <= 3) { score += 18; reasons.push('last check in was tender'); }
        if (typeof last.stress_int === 'number' && last.stress_int >= 8) { score += 15; reasons.push('stress was high at last check in'); }
      }

      // Signal 4: struggle window match (e.g. evenings, Sundays)
      const windows: string[] = Array.isArray(profile.struggle_windows) ? profile.struggle_windows : [];
      const now = new Date();
      const hour = now.getHours();
      const dow = now.getDay();
      const matchesWindow = windows.some((w) => {
        const s = String(w).toLowerCase();
        if (s.includes('evening') && hour >= 18) return true;
        if (s.includes('morning') && hour < 11) return true;
        if (s.includes('night') && hour >= 21) return true;
        if (s.includes('sunday') && dow === 0) return true;
        if (s.includes('monday') && dow === 1) return true;
        return false;
      });
      if (matchesWindow) { score += 10; reasons.push('this is usually a harder window for you'); }

      score = Math.min(100, score);
      const level: SpiralRiskSignal['level'] =
        score >= 45 ? 'elevated' : score >= 22 ? 'watch' : 'low';

      // Build a soft, Thera-initiated suggestion — only for watch/elevated.
      let suggestion: SpiralRiskSignal['suggestion'] = null;
      if (level !== 'low') {
        const coping: string[] = Array.isArray(profile.preferred_coping) ? profile.preferred_coping : [];
        const prefersBreath = coping.some(c => /breath/i.test(String(c)));
        const prefersWrite = coping.some(c => /journal|write|reflect/i.test(String(c)));

        if (level === 'elevated') {
          suggestion = {
            title: 'Thera noticed a pattern',
            body: reasons.slice(0, 2).join(', ') + '. A short reset now tends to keep the rest of the day softer.',
            cta: prefersBreath ? 'Two minutes of breathing' : 'Open a moment of calm',
            to: prefersBreath ? '/emergency-calm?start=breathing' : '/emergency-calm',
          };
        } else {
          suggestion = {
            title: 'Checking in gently',
            body: reasons[0] ? `Thera noticed ${reasons[0]}. No pressure — just here.` : 'Thera is here if you want to land for a minute.',
            cta: prefersWrite ? 'Write one line' : 'Quick check in',
            to: prefersWrite ? '/journal/new' : '/check-in',
          };
        }
      }

      setSignal({ level, score, reasons, suggestion });
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  return { signal, loading };
}
