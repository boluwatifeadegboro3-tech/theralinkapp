import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface SprintDay {
  id: string;
  user_id: string;
  day_number: number;
  completed_at: string;
  reflection_notes: string | null;
  created_at: string;
}

export const SPRINT_DAYS = [
  { day: 1, title: "What's actually stressing you?", subtitle: 'List your top 3 stressors and tag their intensity' },
  { day: 2, title: 'Breathing control under pressure', subtitle: 'Guided 4-7-8 breathing with timer' },
  { day: 3, title: 'Catch the thought', subtitle: 'Identify automatic negative thoughts' },
  { day: 4, title: 'Reframe it', subtitle: 'Build a balanced alternative thought' },
  { day: 5, title: 'Trigger awareness', subtitle: 'Map triggers to body sensations' },
  { day: 6, title: 'Self-talk rewrite', subtitle: 'Replace inner critic with compassion' },
  { day: 7, title: 'Progress reflection', subtitle: 'Review your week and celebrate' },
] as const;

const COOLDOWN_HOURS = 24;

export function useStabilitySprint() {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();

  const { data: completedDays = [], isLoading } = useQuery({
    queryKey: ['stability-sprint', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('stability_sprint_progress')
        .select('*')
        .eq('user_id', user.id)
        .order('day_number');
      if (error) throw error;
      return (data || []) as SprintDay[];
    },
    enabled: !!user,
    staleTime: 30_000,
  });

  const sprintStarted = !!(profile as any)?.stability_sprint_started_at;
  const sprintCompleted = !!(profile as any)?.stability_sprint_completed;
  const completedDayNumbers = new Set(completedDays.map(d => d.day_number));

  // Current day is the next uncompleted day (sequential)
  const currentDay = sprintStarted
    ? Math.min(
        SPRINT_DAYS.length,
        Math.max(1, ...Array.from(completedDayNumbers)) + (completedDayNumbers.size > 0 ? 1 : 0)
      )
    : 1;

  // Check if 24 hours have passed since the last completed day
  const lastCompletedDay = completedDays.length > 0
    ? completedDays.reduce((latest, d) =>
        new Date(d.completed_at) > new Date(latest.completed_at) ? d : latest
      )
    : null;

  const canUnlockNextDay = (() => {
    if (!sprintStarted) return true; // Can start day 1
    if (completedDayNumbers.size === 0) return true; // No days done yet, can do day 1
    if (!lastCompletedDay) return true;
    const hoursSinceLastCompletion =
      (Date.now() - new Date(lastCompletedDay.completed_at).getTime()) / (1000 * 60 * 60);
    return hoursSinceLastCompletion >= COOLDOWN_HOURS;
  })();

  const startSprint = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('profiles')
        .update({ stability_sprint_started_at: new Date().toISOString() })
        .eq('id', user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth-profile'] });
    },
  });

  const completeDay = useMutation({
    mutationFn: async ({ dayNumber, reflectionNotes }: { dayNumber: number; reflectionNotes?: string }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('stability_sprint_progress')
        .insert({
          user_id: user.id,
          day_number: dayNumber,
          reflection_notes: reflectionNotes || null,
        });
      if (error) throw error;

      // If this is day 7, mark sprint as completed
      if (dayNumber === 7) {
        await supabase
          .from('profiles')
          .update({ stability_sprint_completed: true })
          .eq('id', user.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stability-sprint'] });
      queryClient.invalidateQueries({ queryKey: ['auth-profile'] });
    },
  });

  return {
    completedDays,
    completedDayNumbers,
    currentDay,
    sprintStarted,
    sprintCompleted,
    isLoading,
    startSprint,
    completeDay,
    canUnlockNextDay,
  };
}
