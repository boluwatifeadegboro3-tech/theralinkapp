import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { startOfWeek, differenceInDays, endOfWeek } from 'date-fns';
import { format } from '@/lib/dateFormat';
function getISOWeekStart() {
  return format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
}

function getCurrentWeekNumber(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now.getTime() - start.getTime();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  return Math.ceil(diff / oneWeek);
}

export function useWeeklyChallenge() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const weekStart = getISOWeekStart();
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
  const daysRemaining = Math.max(0, differenceInDays(weekEnd, new Date()));

  // Fetch active challenge for this week (rotate through 5 challenges)
  const { data: challenge, isLoading: challengeLoading } = useQuery({
    queryKey: ['weekly-challenge'],
    queryFn: async () => {
      const weekNum = ((getCurrentWeekNumber() - 1) % 5) + 1;
      const { data, error } = await supabase
        .from('weekly_challenges')
        .select('*')
        .eq('week_number', weekNum)
        .single();
      if (error) throw error;
      return data;
    },
    staleTime: 60 * 60 * 1000, // 1 hour
  });

  // Fetch user's progress for this challenge this week
  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ['weekly-challenge-progress', challenge?.id, weekStart],
    queryFn: async () => {
      if (!user || !challenge) return null;
      const { data, error } = await supabase
        .from('user_challenge_progress')
        .select('*')
        .eq('user_id', user.id)
        .eq('challenge_id', challenge.id)
        .eq('week_start', weekStart)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user && !!challenge,
    staleTime: 30 * 1000,
  });

  const incrementProgress = useMutation({
    mutationFn: async () => {
      if (!user || !challenge) throw new Error('Not ready');
      
      if (progress) {
        const newCount = Math.min(progress.current_count + 1, challenge.goal_count);
        const { error } = await supabase
          .from('user_challenge_progress')
          .update({ 
            current_count: newCount,
            completed: newCount >= challenge.goal_count,
          })
          .eq('id', progress.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_challenge_progress')
          .insert({
            user_id: user.id,
            challenge_id: challenge.id,
            week_start: weekStart,
            current_count: 1,
            completed: 1 >= challenge.goal_count,
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekly-challenge-progress'] });
    },
  });

  return {
    challenge,
    progress,
    daysRemaining,
    isLoading: challengeLoading || progressLoading,
    currentCount: progress?.current_count ?? 0,
    goalCount: challenge?.goal_count ?? 0,
    isCompleted: progress?.completed ?? false,
    incrementProgress,
  };
}
