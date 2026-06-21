import { useMemo } from 'react';
import { useAuth } from '@/lib/auth';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  FOCUS_LIBRARY,
  CATEGORY_LABEL,
  type DailyFocus,
  type FocusCategory,
} from '@/lib/todaysFocusLibrary';

const HISTORY_KEY = 'tl_focus_history_v1';
const HISTORY_LIMIT = 10;

const OVERWHELM_TAGS = ['overwhelm', 'overwhelmed', 'anxious', 'anxiety', 'panic', 'stressed', 'stress', 'tense'];
const RUMINATION_TAGS = ['rumination', 'racing', 'overthinking', 'spiraling', 'spiralling', 'looping'];
const SAD_TAGS = ['sad', 'down', 'low', 'lonely', 'hopeless', 'numb', 'empty'];

function readHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, HISTORY_LIMIT) : [];
  } catch {
    return [];
  }
}

function writeHistory(history: string[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, HISTORY_LIMIT)));
  } catch {
    /* ignore */
  }
}

function hashSeed(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function pickCategories(args: {
  hasRiskFlag: boolean;
  lowMood: boolean;
  highStress: boolean;
  hasOverwhelm: boolean;
  hasRumination: boolean;
  hasSadness: boolean;
}): FocusCategory[] {
  const { hasRiskFlag, lowMood, highStress, hasOverwhelm, hasRumination, hasSadness } = args;

  if (hasRiskFlag) return ['self_compassion', 'stress_management', 'mindfulness'];
  if (hasRumination) return ['overthinking_reduction', 'mindfulness', 'self_compassion'];
  if (hasOverwhelm || highStress) return ['anxiety_management', 'mindfulness', 'stress_management', 'self_compassion'];
  if (hasSadness || lowMood) return ['self_compassion', 'resilience', 'gratitude', 'emotional_awareness'];

  // Steady state — rotate across the full library.
  return [
    'mindfulness',
    'gratitude',
    'self_esteem',
    'boundaries',
    'resilience',
    'emotional_awareness',
    'overthinking_reduction',
    'anxiety_management',
    'self_compassion',
    'stress_management',
  ];
}

export interface DailyFocusResult {
  focus: DailyFocus;
  categoryLabel: string;
  loading: boolean;
}

export function useDailyFocus(): DailyFocusResult {
  const { user } = useAuth();
  const { data: dash, isLoading } = useDashboardData();

  const focus = useMemo<DailyFocus>(() => {
    const checkIns: any[] = dash?.checkIns ?? [];
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = checkIns.filter(c => new Date(c.created_at).getTime() >= weekAgo);

    let hasOverwhelm = false;
    let hasRumination = false;
    let hasSadness = false;
    let lowMood = false;
    let highStress = false;

    for (const ci of recent) {
      if (typeof ci.mood_int === 'number' && ci.mood_int <= 4) lowMood = true;
      if (typeof ci.stress_int === 'number' && ci.stress_int >= 7) highStress = true;
      const tags = (ci.feeling_tags || []).map((t: any) => String(t).toLowerCase());
      if (tags.some((t: string) => OVERWHELM_TAGS.includes(t))) hasOverwhelm = true;
      if (tags.some((t: string) => RUMINATION_TAGS.includes(t))) hasRumination = true;
      if (tags.some((t: string) => SAD_TAGS.includes(t))) hasSadness = true;
    }

    const categories = pickCategories({
      hasRiskFlag: !!dash?.hasRiskFlag,
      lowMood,
      highStress,
      hasOverwhelm,
      hasRumination,
      hasSadness,
    });

    const todayKey = new Date().toISOString().slice(0, 10);
    const seed = hashSeed(`${user?.id ?? 'anon'}-${todayKey}`);

    // Pool of focuses in the eligible categories.
    const pool = FOCUS_LIBRARY.filter(f => categories.includes(f.category));
    const history = readHistory();
    const fresh = pool.filter(f => !history.includes(f.id));
    const candidates = fresh.length > 0 ? fresh : pool;

    const picked = candidates[seed % candidates.length] ?? FOCUS_LIBRARY[0];

    // Update rolling history if this is a new pick for the day.
    if (history[0] !== picked.id) {
      writeHistory([picked.id, ...history.filter(id => id !== picked.id)]);
    }

    return picked;
  }, [dash, user?.id]);

  return {
    focus,
    categoryLabel: CATEGORY_LABEL[focus.category],
    loading: isLoading,
  };
}
