import { inEnglish, type Say } from '@/i18n/plain';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FIRST_WEEK_TITLES } from '@/lib/firstWeekGuide';
import type { TFunction } from 'i18next';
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

const SPRINT_DAY_NUMBERS = [1, 2, 3, 4, 5, 6, 7] as const;

export function sprintDays(t: TFunction, say: Say = inEnglish): { day: number; title: string; subtitle: string }[] {
  return SPRINT_DAY_NUMBERS.map((day) => ({
    day,
    // New keys with the authored English as default, so no language shows the old breathing-day title.
    title: t(`tools:stabilitySprint.guided.days.${day}`, say(FIRST_WEEK_TITLES[day])),
    subtitle: t(`tools:stabilitySprint.days.${day}.subtitle`),
  }));
}

const COOLDOWN_HOURS = 24;

export function useStabilitySprint() {
  const { user, profile, refreshProfile } = useAuth();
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
  const completedDayNumbers = new Set(completedDays.map(d => d.day_number));
  const sprintCompleted = SPRINT_DAY_NUMBERS.every(day => completedDayNumbers.has(day));

  // Current day is the next uncompleted day (sequential)
  const currentDay = sprintStarted
    ? SPRINT_DAY_NUMBERS.find(day => !completedDayNumbers.has(day)) ?? 7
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
      // eslint-disable-next-line react-hooks/purity -- deliberately reads live wall-clock time on every render to check a 24h cooldown window; freezing it via useState/useMemo would make this check stale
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
    onSuccess: async () => {
      await refreshProfile();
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
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ stability_sprint_completed: true })
          .eq('id', user.id);
        if (profileError) throw profileError;
      }
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['stability-sprint', user?.id] }),
        refreshProfile(),
      ]);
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
