import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { subDays, format, differenceInDays, startOfDay } from 'date-fns';

export function useGrowthData() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['growth-data', user?.id],
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');

      const thirtyDaysAgo = subDays(new Date(), 30).toISOString();

      const [checkInsRes, spiralsRes] = await Promise.all([
        supabase
          .from('check_ins')
          .select('id, mood_int, stress_int, created_at, feeling_tags')
          .eq('user_id', user.id)
          .gte('created_at', thirtyDaysAgo)
          .order('created_at', { ascending: true }),
        supabase
          .from('spiral_sessions')
          .select('id, started_at, completed_at, state_stabilised, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true }),
      ]);

      const checkIns = checkInsRes.data || [];
      const spirals = spiralsRes.data || [];

      // Total counts
      const totalJournalEntries = checkIns.length;
      const totalCalmingSessions = spirals.filter(s => s.state_stabilised).length;
      const totalSpiralsInterrupted = spirals.length;

      // Longest check-in streak
      const checkInDates = [...new Set(checkIns.map(c => format(new Date(c.created_at), 'yyyy-MM-dd')))].sort();
      let longestStreak = 0;
      let currentStreak = 1;
      for (let i = 1; i < checkInDates.length; i++) {
        const diff = differenceInDays(new Date(checkInDates[i]), new Date(checkInDates[i - 1]));
        if (diff === 1) {
          currentStreak++;
          longestStreak = Math.max(longestStreak, currentStreak);
        } else {
          currentStreak = 1;
        }
      }
      longestStreak = Math.max(longestStreak, currentStreak);
      if (checkInDates.length === 0) longestStreak = 0;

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

      // Most common emotional trigger
      const allTags: string[] = [];
      checkIns.forEach(c => {
        if (c.feeling_tags) allTags.push(...c.feeling_tags);
      });
      const tagCounts: Record<string, number> = {};
      allTags.forEach(tag => { tagCounts[tag] = (tagCounts[tag] || 0) + 1; });
      const topTrigger = Object.entries(tagCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || null;

      // Mood chart data (30 days)
      const moodChartData = checkIns.map(c => ({
        date: format(new Date(c.created_at), 'MMM d'),
        mood: c.mood_int,
        stress: c.stress_int,
      }));

      return {
        totalCalmingSessions,
        totalJournalEntries,
        longestStreak,
        moodTrend,
        totalSpiralsInterrupted,
        longestCalmStreak,
        topTrigger,
        moodChartData,
        recentAvgMood,
        recentAvgStress,
      };
    },
    enabled: !!user,
    staleTime: 60_000,
  });
}
