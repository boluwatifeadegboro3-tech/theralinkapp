import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface SpiralRiskSignal {
  level: 'low' | 'watch' | 'elevated';
  score: number; // 0-100
  reasons: string[];
  /** Stable, untranslated identifiers for the reasons that fired (same order as `reasons`) - for building a dismissal signature that doesn't change with the UI language or (via 'harderWindow', which depends on the current hour/day) just from reloading the page later the same day. */
  reasonKeys: string[];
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
  const { t } = useTranslation('dashboard');
  const [signal, setSignal] = useState<SpiralRiskSignal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bails out of the fetch lifecycle when there's no user; loading tracks that lifecycle, not a value derivable from props during render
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
      const reasonKeys: string[] = [];
      const pushReason = (key: string) => {
        reasons.push(t(`spiralRisk.reasons.${key}`));
        reasonKeys.push(key);
      };
      let score = 0;

      // Signal 1: recent spirals in last 7d
      const recentSpirals = spirals.filter(s => new Date(s.started_at) >= new Date(sevenDaysAgo));
      if (recentSpirals.length >= 3) { score += 35; pushReason('frequentGroundingSessions'); }
      else if (recentSpirals.length === 2) { score += 18; pushReason('twoGroundingSessions'); }

      // Signal 2: declining mood trend
      if (profile.mood_trend_14d === 'declining') { score += 20; pushReason('moodTrendingLower'); }
      if (profile.stress_trend_14d === 'rising') { score += 18; pushReason('stressTrendingUp'); }
      if (profile.sleep_trend_14d === 'declining') { score += 12; pushReason('sleepLighter'); }

      // Signal 3: last check-in below baseline
      const last = checkIns[0];
      if (last) {
        if (typeof last.mood_int === 'number' && last.mood_int <= 3) { score += 18; pushReason('lastCheckInTender'); }
        if (typeof last.stress_int === 'number' && last.stress_int >= 8) { score += 15; pushReason('stressHighLastCheckIn'); }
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
      if (matchesWindow) { score += 10; pushReason('harderWindow'); }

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
            title: t('spiralRisk.suggestion.elevatedTitle'),
            body: t('spiralRisk.suggestion.elevatedBody', { reasons: reasons.slice(0, 2).join(', ') }),
            cta: prefersBreath ? t('spiralRisk.suggestion.ctaBreathing') : t('spiralRisk.suggestion.ctaCalm'),
            to: prefersBreath ? '/emergency-calm?start=breathing' : '/emergency-calm',
          };
        } else {
          suggestion = {
            title: t('spiralRisk.suggestion.watchTitle'),
            body: reasons[0]
              ? t('spiralRisk.suggestion.watchBodyWithReason', { reason: reasons[0] })
              : t('spiralRisk.suggestion.watchBodyDefault'),
            cta: prefersWrite ? t('spiralRisk.suggestion.ctaWrite') : t('spiralRisk.suggestion.ctaCheckIn'),
            to: prefersWrite ? '/journal/new' : '/check-in',
          };
        }
      }

      setSignal({ level, score, reasons, reasonKeys, suggestion });
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user, t]);

  return { signal, loading };
}
