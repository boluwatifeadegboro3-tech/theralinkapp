import { parseISO, getDay, getHours } from 'date-fns';
import { format } from '@/lib/dateFormat';
interface CheckIn {
  mood_int: number | null;
  stress_int: number | null;
  feeling_tags: string[] | null;
  created_at: string;
}

export interface DetectedPatterns {
  // Time patterns
  bestDayOfWeek: string | null;
  worstDayOfWeek: string | null;
  preferredCheckInTime: 'morning' | 'afternoon' | 'evening' | null;
  
  // Emotional patterns
  recurringFeelings: string[];
  stressTriggers: string[];
  
  // Correlations
  stressMoodCorrelation: 'strong' | 'moderate' | 'weak';
  
  // Trend insights
  weekendVsWeekday: 'better-weekends' | 'better-weekdays' | 'no-difference';
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function analyzePatterns(checkIns: CheckIn[]): DetectedPatterns {
  // Only count rows that actually have both numeric scores. The schema now
  // allows nulls (users can save reflection-only check ins) so we must filter.
  const scored = checkIns.filter(
    (c) => typeof c.mood_int === 'number' && typeof c.stress_int === 'number',
  );
  if (scored.length < 5) {
    return {
      bestDayOfWeek: null,
      worstDayOfWeek: null,
      preferredCheckInTime: null,
      recurringFeelings: [],
      stressTriggers: [],
      stressMoodCorrelation: 'weak',
      weekendVsWeekday: 'no-difference',
    };
  }

  // Analyze by day of week
  const dayStats: Record<number, { moods: number[]; stresses: number[] }> = {};
  for (let i = 0; i < 7; i++) {
    dayStats[i] = { moods: [], stresses: [] };
  }

  // Analyze by time of day
  const timeStats: Record<string, number> = { morning: 0, afternoon: 0, evening: 0 };

  // Track feeling tags
  const tagCounts: Record<string, number> = {};
  const highStressTags: Record<string, number> = {};

  scored.forEach(checkIn => {
    const date = parseISO(checkIn.created_at);
    const dayOfWeek = getDay(date);
    const hour = getHours(date);

    // Day of week stats
    dayStats[dayOfWeek].moods.push(checkIn.mood_int as number);
    dayStats[dayOfWeek].stresses.push(checkIn.stress_int as number);

    // Time of day
    if (hour >= 5 && hour < 12) timeStats.morning++;
    else if (hour >= 12 && hour < 17) timeStats.afternoon++;
    else timeStats.evening++;

    // Feeling tags
    checkIn.feeling_tags?.forEach(tag => {
      const normalized = tag.toLowerCase();
      tagCounts[normalized] = (tagCounts[normalized] || 0) + 1;

      // Track tags associated with high stress
      if ((checkIn.stress_int as number) >= 7) {
        highStressTags[normalized] = (highStressTags[normalized] || 0) + 1;
      }
    });
  });

  // Find best and worst days
  const dayAverages = Object.entries(dayStats)
    .filter(([_, stats]) => stats.moods.length >= 2)
    .map(([day, stats]) => ({
      day: parseInt(day),
      avgMood: stats.moods.reduce((a, b) => a + b, 0) / stats.moods.length,
      avgStress: stats.stresses.reduce((a, b) => a + b, 0) / stats.stresses.length,
    }));

  let bestDayOfWeek: string | null = null;
  let worstDayOfWeek: string | null = null;

  if (dayAverages.length >= 3) {
    const sorted = [...dayAverages].sort((a, b) => b.avgMood - a.avgMood);
    const best = sorted[0];
    const worst = sorted[sorted.length - 1];

    // Only report if there's meaningful difference
    if (best.avgMood - worst.avgMood >= 1) {
      bestDayOfWeek = DAY_NAMES[best.day];
      worstDayOfWeek = DAY_NAMES[worst.day];
    }
  }

  // Preferred check in time
  let preferredCheckInTime: 'morning' | 'afternoon' | 'evening' | null = null;
  const totalCheckIns = timeStats.morning + timeStats.afternoon + timeStats.evening;
  if (totalCheckIns >= 5) {
    if (timeStats.morning / totalCheckIns >= 0.5) preferredCheckInTime = 'morning';
    else if (timeStats.afternoon / totalCheckIns >= 0.5) preferredCheckInTime = 'afternoon';
    else if (timeStats.evening / totalCheckIns >= 0.5) preferredCheckInTime = 'evening';
  }

  // Recurring feelings (at least 3 occurrences)
  const recurringFeelings = Object.entries(tagCounts)
    .filter(([_, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag]) => tag);

  // Stress triggers (feelings that often appear with high stress)
  const stressTriggers = Object.entries(highStressTags)
    .filter(([_, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([tag]) => tag);

  // Calculate stress-mood correlation (only on rows with both scores)
  const moods = scored.map(c => c.mood_int as number);
  const stresses = scored.map(c => c.stress_int as number);
  const correlation = calculateCorrelation(moods, stresses);

  let stressMoodCorrelation: 'strong' | 'moderate' | 'weak' = 'weak';
  if (Math.abs(correlation) >= 0.6) stressMoodCorrelation = 'strong';
  else if (Math.abs(correlation) >= 0.3) stressMoodCorrelation = 'moderate';

  // Weekend vs weekday comparison
  const weekdayMoods = [1, 2, 3, 4, 5].flatMap(d => dayStats[d].moods);
  const weekendMoods = [0, 6].flatMap(d => dayStats[d].moods);
  
  let weekendVsWeekday: 'better-weekends' | 'better-weekdays' | 'no-difference' = 'no-difference';
  if (weekdayMoods.length >= 3 && weekendMoods.length >= 2) {
    const weekdayAvg = weekdayMoods.reduce((a, b) => a + b, 0) / weekdayMoods.length;
    const weekendAvg = weekendMoods.reduce((a, b) => a + b, 0) / weekendMoods.length;
    const diff = weekendAvg - weekdayAvg;
    
    if (diff >= 0.8) weekendVsWeekday = 'better-weekends';
    else if (diff <= -0.8) weekendVsWeekday = 'better-weekdays';
  }

  return {
    bestDayOfWeek,
    worstDayOfWeek,
    preferredCheckInTime,
    recurringFeelings,
    stressTriggers,
    stressMoodCorrelation,
    weekendVsWeekday,
  };
}

function calculateCorrelation(x: number[], y: number[]): number {
  const n = x.length;
  if (n < 3) return 0;

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((total, xi, i) => total + xi * y[i], 0);
  const sumX2 = x.reduce((total, xi) => total + xi * xi, 0);
  const sumY2 = y.reduce((total, yi) => total + yi * yi, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  if (denominator === 0) return 0;
  return numerator / denominator;
}

// Generate human-readable insights from patterns
export function generateInsightsFromPatterns(patterns: DetectedPatterns): string[] {
  const insights: string[] = [];

  if (patterns.bestDayOfWeek && patterns.worstDayOfWeek) {
    insights.push(`Your mood tends to be highest on ${patterns.bestDayOfWeek}s and lowest on ${patterns.worstDayOfWeek}s.`);
  }

  if (patterns.weekendVsWeekday === 'better-weekends') {
    insights.push('You tend to feel better on weekends. Consider what makes those days different.');
  } else if (patterns.weekendVsWeekday === 'better-weekdays') {
    insights.push('You tend to feel better on weekdays. Structure might be helpful for you.');
  }

  if (patterns.stressMoodCorrelation === 'strong') {
    insights.push('Your stress and mood are closely linked. Managing stress could significantly improve your mood.');
  }

  if (patterns.stressTriggers.length > 0) {
    insights.push(`When you feel ${patterns.stressTriggers.join(' or ')}, your stress tends to spike.`);
  }

  return insights;
}

// ---------------------------------------------------------------------------
// Therapist-facing summary. Every line is a plain count or average taken from
// the client's own check-ins (no guessed causes), written in the third person
// so it reads as clinical context rather than advice to the client.
// ---------------------------------------------------------------------------
export interface TherapistPatternSummary {
  total: number;
  recent14: number;
  moodTrend: { recentAvg: number; priorAvg: number; direction: 'down' | 'up' | 'steady' } | null;
  highStress: { count: number; of: number } | null;
  lowMood: { count: number; of: number } | null;
  bestDay: { day: string; avg: number } | null;
  worstDay: { day: string; avg: number } | null;
  weekendVsWeekday: DetectedPatterns['weekendVsWeekday'];
  stressLinkedToLowMood: boolean;
  preferredCheckInTime: DetectedPatterns['preferredCheckInTime'];
  recurringFeelings: { tag: string; count: number }[];
  stressTriggers: { tag: string; count: number; highStressTotal: number }[];
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function buildTherapistPatternSummary(checkIns: CheckIn[], now: Date = new Date()): TherapistPatternSummary {
  const scored = checkIns.filter((c) => typeof c.mood_int === 'number' && typeof c.stress_int === 'number');
  const dayMs = 86_400_000;
  const ageDays = (c: CheckIn) => (now.getTime() - parseISO(c.created_at).getTime()) / dayMs;
  const base = analyzePatterns(checkIns);

  const recent = scored.filter((c) => ageDays(c) <= 7);
  const prior = scored.filter((c) => ageDays(c) > 7 && ageDays(c) <= 35);
  let moodTrend: TherapistPatternSummary['moodTrend'] = null;
  if (recent.length >= 3 && prior.length >= 3) {
    const r = avg(recent.map((c) => c.mood_int as number));
    const p = avg(prior.map((c) => c.mood_int as number));
    const diff = r - p;
    moodTrend = { recentAvg: round1(r), priorAvg: round1(p), direction: diff <= -1 ? 'down' : diff >= 1 ? 'up' : 'steady' };
  }

  const highStressRows = scored.filter((c) => (c.stress_int as number) >= 7);
  const lowMoodRows = scored.filter((c) => (c.mood_int as number) <= 3);

  // Day-of-week averages, same rule as analyzePatterns (2+ check-ins per day, 3+ days, gap of 1+).
  const byDay: Record<number, number[]> = {};
  scored.forEach((c) => { const d = getDay(parseISO(c.created_at)); (byDay[d] ||= []).push(c.mood_int as number); });
  const days = Object.entries(byDay).filter(([, m]) => m.length >= 2).map(([d, m]) => ({ day: DAY_NAMES[+d], avg: round1(avg(m)) }));
  let bestDay: TherapistPatternSummary['bestDay'] = null;
  let worstDay: TherapistPatternSummary['worstDay'] = null;
  if (days.length >= 3) {
    const sorted = [...days].sort((a, b) => b.avg - a.avg);
    if (sorted[0].avg - sorted[sorted.length - 1].avg >= 1) { bestDay = sorted[0]; worstDay = sorted[sorted.length - 1]; }
  }

  const tagCounts: Record<string, number> = {};
  const highStressTagCounts: Record<string, number> = {};
  scored.forEach((c) => c.feeling_tags?.forEach((tag) => {
    const k = tag.toLowerCase();
    tagCounts[k] = (tagCounts[k] || 0) + 1;
    if ((c.stress_int as number) >= 7) highStressTagCounts[k] = (highStressTagCounts[k] || 0) + 1;
  }));

  const corr = scored.length >= 5
    ? calculateCorrelation(scored.map((c) => c.mood_int as number), scored.map((c) => c.stress_int as number))
    : 0;

  return {
    total: scored.length,
    recent14: scored.filter((c) => ageDays(c) <= 14).length,
    moodTrend,
    highStress: scored.length >= 5 && highStressRows.length > 0 ? { count: highStressRows.length, of: scored.length } : null,
    lowMood: scored.length >= 5 && lowMoodRows.length > 0 ? { count: lowMoodRows.length, of: scored.length } : null,
    bestDay,
    worstDay,
    weekendVsWeekday: base.weekendVsWeekday,
    stressLinkedToLowMood: corr <= -0.6,
    preferredCheckInTime: base.preferredCheckInTime,
    recurringFeelings: Object.entries(tagCounts).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([tag, count]) => ({ tag, count })),
    stressTriggers: Object.entries(highStressTagCounts).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([tag, count]) => ({ tag, count, highStressTotal: highStressRows.length })),
  };
}
