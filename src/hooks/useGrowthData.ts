import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { subDays, format, differenceInDays, startOfDay, addDays } from 'date-fns';
import { analyzePatterns, generateInsightsFromPatterns } from '@/lib/patternAnalysis';
import { calculateStreak } from '@/lib/streakUtils';

export function useGrowthData(days: number = 30) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['growth-data', user?.id, days],
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');

      const rangeStart = subDays(new Date(), days).toISOString();

      const [checkInsRes, spiralsRes, profileRes, sprintProgressRes] = await Promise.all([
        supabase
          .from('check_ins')
          .select('id, mood_int, stress_int, created_at, feeling_tags')
          .eq('user_id', user.id)
          .gte('created_at', rangeStart)
          .order('created_at', { ascending: true }),
        supabase
          .from('spiral_sessions')
          .select('id, started_at, completed_at, state_stabilised, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true }),
        supabase
          .from('profiles')
          .select('stability_sprint_started_at, stability_sprint_completed')
          .eq('id', user.id)
          .single(),
        supabase
          .from('stability_sprint_progress')
          .select('day_number, completed_at')
          .eq('user_id', user.id)
          .order('day_number', { ascending: true }),
      ]);

      const checkIns = checkInsRes.data || [];
      const spirals = spiralsRes.data || [];
      const profile = profileRes.data;
      const sprintProgress = sprintProgressRes.data || [];

      // Total counts
      const totalJournalEntries = checkIns.length;
      const totalCalmingSessions = spirals.filter(s => s.state_stabilised).length;
      const totalSpiralsInterrupted = spirals.length;

      // Longest check in streak
      const checkInDates = [...new Set(checkIns.map(c => format(new Date(c.created_at), 'yyyy-MM-dd')))].sort();
      let longestStreak = 0;
      let currentStreakCalc = 1;
      for (let i = 1; i < checkInDates.length; i++) {
        const diff = differenceInDays(new Date(checkInDates[i]), new Date(checkInDates[i - 1]));
        if (diff === 1) {
          currentStreakCalc++;
          longestStreak = Math.max(longestStreak, currentStreakCalc);
        } else {
          currentStreakCalc = 1;
        }
      }
      longestStreak = Math.max(longestStreak, currentStreakCalc);
      if (checkInDates.length === 0) longestStreak = 0;

      // Current streak (active)
      const currentStreak = calculateStreak(checkIns);

      // Mood trend (last 14 days vs prior 14 days)
      const fourteenDaysAgo = subDays(new Date(), 14);
      const recentCheckIns = checkIns.filter(c => new Date(c.created_at) >= fourteenDaysAgo);
      const olderCheckIns = checkIns.filter(c => new Date(c.created_at) < fourteenDaysAgo);

      const recentAvgMood = recentCheckIns.length > 0
        ? recentCheckIns.reduce((s, c) => s + c.mood_int, 0) / recentCheckIns.length
        : null;
      const olderAvgMood = olderCheckIns.length > 0
        ? olderCheckIns.reduce((s, c) => s + c.mood_int, 0) / olderCheckIns.length
        : null;
      const recentAvgStress = recentCheckIns.length > 0
        ? recentCheckIns.reduce((s, c) => s + c.stress_int, 0) / recentCheckIns.length
        : null;

      let moodTrend: 'improving' | 'stable' | 'high_stress' = 'stable';
      if (recentAvgStress !== null && recentAvgStress > 7) {
        moodTrend = 'high_stress';
      } else if (recentAvgMood !== null && olderAvgMood !== null && recentAvgMood > olderAvgMood + 0.5) {
        moodTrend = 'improving';
      }

      // Longest calm streak (days between spirals)
      let longestCalmStreak = 0;
      if (spirals.length > 1) {
        const spiralDates = spirals.map(s => startOfDay(new Date(s.created_at)));
        for (let i = 1; i < spiralDates.length; i++) {
          const gap = differenceInDays(spiralDates[i], spiralDates[i - 1]);
          longestCalmStreak = Math.max(longestCalmStreak, gap);
        }
      } else if (spirals.length === 1) {
        longestCalmStreak = differenceInDays(new Date(), startOfDay(new Date(spirals[0].created_at)));
      }

      // Tag counts & breakdown
      const allTags: string[] = [];
      checkIns.forEach(c => {
        if (c.feeling_tags) allTags.push(...c.feeling_tags);
      });
      const tagCounts: Record<string, number> = {};
      allTags.forEach(tag => { tagCounts[tag] = (tagCounts[tag] || 0) + 1; });
      const topTrigger = Object.entries(tagCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || null;

      const tagBreakdown = Object.entries(tagCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 8)
        .map(([tag, count]) => ({ tag, count }));

      // Mood chart data
      const moodChartData = checkIns.map(c => ({
        date: format(new Date(c.created_at), 'MMM d'),
        mood: c.mood_int,
        stress: c.stress_int,
      }));

      // Pattern analysis
      const patterns = analyzePatterns(checkIns.map(c => ({
        mood_int: c.mood_int,
        stress_int: c.stress_int,
        feeling_tags: c.feeling_tags,
        created_at: c.created_at,
      })));
      const insights = generateInsightsFromPatterns(patterns);

      // Sprint impact
      const sprintCompleted = profile?.stability_sprint_completed ?? false;
      const sprintStartedAt = profile?.stability_sprint_started_at;
      let sprintMoodDelta: number | null = null;

      if (sprintStartedAt) {
        const sprintStart = new Date(sprintStartedAt);
        const sprintEnd = addDays(sprintStart, 7);
        const weekBefore = subDays(sprintStart, 7);

        // Fetch all check ins for sprint comparison (may be outside current range)
        const { data: allCheckIns } = await supabase
          .from('check_ins')
          .select('mood_int, created_at')
          .eq('user_id', user.id)
          .gte('created_at', weekBefore.toISOString())
          .lte('created_at', sprintEnd.toISOString());

        if (allCheckIns && allCheckIns.length > 0) {
          const duringSprintMoods = allCheckIns.filter(c => {
            const d = new Date(c.created_at);
            return d >= sprintStart && d <= sprintEnd;
          });
          const beforeSprintMoods = allCheckIns.filter(c => {
            const d = new Date(c.created_at);
            return d >= weekBefore && d < sprintStart;
          });

          if (duringSprintMoods.length > 0 && beforeSprintMoods.length > 0) {
            const avgDuring = duringSprintMoods.reduce((s, c) => s + c.mood_int, 0) / duringSprintMoods.length;
            const avgBefore = beforeSprintMoods.reduce((s, c) => s + c.mood_int, 0) / beforeSprintMoods.length;
            sprintMoodDelta = Math.round((avgDuring - avgBefore) * 10) / 10;
          }
        }
      }

      return {
        totalCalmingSessions,
        totalJournalEntries,
        longestStreak,
        currentStreak,
        moodTrend,
        totalSpiralsInterrupted,
        longestCalmStreak,
        topTrigger,
        tagBreakdown,
        moodChartData,
        recentAvgMood,
        recentAvgStress,
        patterns,
        insights,
        sprintCompleted,
        sprintStartedAt: sprintStartedAt ?? null,
        sprintMoodDelta,
      };
    },
    enabled: !!user,
    staleTime: 60_000,
  });
}
