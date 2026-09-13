import { useState, useCallback, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { startOfWeek } from 'date-fns';
import { format } from '@/lib/dateFormat';
export type OutcomeCheckin = {
  id: string;
  week_of: string;
  created_at: string;
};

export type OutcomeMetric = {
  id: string;
  checkin_id: string;
  metric_type: string;
  metric_value: number;
  notes: string | null;
};

// Metric types by track
export const METRIC_DEFINITIONS: Record<string, {
  type: string;
  label: string;
  question: string;
  min: number;
  max: number;
  unit?: string;
  inverse?: boolean; // true if lower is better
}[]> = {
  anxiety: [
    { type: 'panic_attacks', label: 'Panic Attacks', question: 'How many panic attacks did you have this week?', min: 0, max: 20, inverse: true },
    { type: 'avoidance_instances', label: 'Avoidance', question: 'How many times did you avoid something due to anxiety?', min: 0, max: 20, inverse: true },
    { type: 'anxiety_level', label: 'Overall Anxiety', question: 'Rate your overall anxiety this week', min: 1, max: 10, inverse: true },
  ],
  burnout: [
    { type: 'restorative_rest_hours', label: 'Restorative Rest', question: 'How many hours of truly restorative rest did you get?', min: 0, max: 40, unit: 'hours' },
    { type: 'energy_level', label: 'Energy Level', question: 'Rate your average energy level', min: 1, max: 10 },
    { type: 'work_overtime_hours', label: 'Overtime', question: 'How many hours of overtime did you work?', min: 0, max: 40, unit: 'hours', inverse: true },
  ],
  depression: [
    { type: 'activities_completed', label: 'Activities', question: 'How many meaningful activities did you complete?', min: 0, max: 30 },
    { type: 'social_interactions', label: 'Social Connections', question: 'How many meaningful social interactions did you have?', min: 0, max: 20 },
    { type: 'motivation_level', label: 'Motivation', question: 'Rate your average motivation', min: 1, max: 10 },
  ],
  conflict: [
    { type: 'conflicts_had', label: 'Conflicts', question: 'How many conflicts/disagreements did you have?', min: 0, max: 20 },
    { type: 'conflicts_resolved', label: 'Resolved Calmly', question: 'How many were resolved calmly?', min: 0, max: 20 },
    { type: 'anger_episodes', label: 'Anger Episodes', question: 'How many times did anger overwhelm you?', min: 0, max: 20, inverse: true },
  ],
  general: [
    { type: 'mood_average', label: 'Overall Mood', question: 'Rate your average mood this week', min: 1, max: 10 },
    { type: 'stress_level', label: 'Stress Level', question: 'Rate your average stress level', min: 1, max: 10, inverse: true },
    { type: 'self_care_days', label: 'Self care', question: 'How many days did you practice self care?', min: 0, max: 7 },
  ]
};

export function useOutcomeTracking() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get current week start (Monday)
  const getCurrentWeek = useCallback(() => {
    return format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  }, []);

  // Fetch all outcome check ins
  const { data: checkins = [], isLoading: isLoadingCheckins } = useQuery({
    queryKey: ['outcome-checkins', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('weekly_outcome_checkins')
        .select('*')
        .order('week_of', { ascending: false })
        .limit(12);

      if (error) throw error;
      return data as OutcomeCheckin[];
    },
    enabled: !!user
  });

  // Fetch all metrics for the check ins
  const { data: metrics = [], isLoading: isLoadingMetrics } = useQuery({
    queryKey: ['outcome-metrics', user?.id, checkins.map(c => c.id)],
    queryFn: async () => {
      if (!user || !checkins.length) return [];
      
      const { data, error } = await supabase
        .from('outcome_metrics')
        .select('*')
        .in('checkin_id', checkins.map(c => c.id));

      if (error) throw error;
      return data as OutcomeMetric[];
    },
    enabled: !!user && checkins.length > 0
  });

  // Check if current week has a check in
  const hasCurrentWeekCheckin = useCallback(() => {
    const currentWeek = getCurrentWeek();
    return checkins.some(c => c.week_of === currentWeek);
  }, [checkins, getCurrentWeek]);

  // Submit a weekly check in
  const submitCheckin = useMutation({
    mutationFn: async (values: Record<string, { value: number; notes?: string }>) => {
      if (!user) throw new Error('Must be logged in');

      const weekOf = getCurrentWeek();

      // Create the check in
      const { data: checkin, error: checkinError } = await supabase
        .from('weekly_outcome_checkins')
        .insert({
          user_id: user.id,
          week_of: weekOf
        })
        .select()
        .single();

      if (checkinError) throw checkinError;

      // Insert all metrics
      const metricsToInsert = Object.entries(values).map(([type, { value, notes }]) => ({
        checkin_id: checkin.id,
        metric_type: type,
        metric_value: value,
        notes: notes || null
      }));

      const { error: metricsError } = await supabase
        .from('outcome_metrics')
        .insert(metricsToInsert);

      if (metricsError) throw metricsError;

      return checkin;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outcome-checkins'] });
      queryClient.invalidateQueries({ queryKey: ['outcome-metrics'] });
      toast({
        title: "Check-in complete!",
        description: "Your weekly progress has been recorded."
      });
    },
    onError: (error) => {
      console.error('Error submitting check in:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save check in. Please try again."
      });
    }
  });

  // Get trend data for a specific metric
  const getMetricTrend = useCallback((metricType: string) => {
    return checkins.map(checkin => {
      const metric = metrics.find(m => 
        m.checkin_id === checkin.id && m.metric_type === metricType
      );
      return {
        week: checkin.week_of,
        value: metric?.metric_value ?? null
      };
    }).reverse();
  }, [checkins, metrics]);

  // Get metrics for a specific week
  const getWeekMetrics = useCallback((weekOf: string) => {
    const checkin = checkins.find(c => c.week_of === weekOf);
    if (!checkin) return [];
    return metrics.filter(m => m.checkin_id === checkin.id);
  }, [checkins, metrics]);

  return {
    checkins,
    metrics,
    isLoading: isLoadingCheckins || isLoadingMetrics,
    hasCurrentWeekCheckin,
    submitCheckin: submitCheckin.mutate,
    isSubmitting: submitCheckin.isPending,
    getMetricTrend,
    getWeekMetrics,
    getCurrentWeek
  };
}
