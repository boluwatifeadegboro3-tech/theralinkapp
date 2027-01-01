import { isListedPractice } from '@/lib/retired';
import { useState, useCallback, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { useActionCompletion } from '@/hooks/useActionCompletion';

export type Skill = {
  id: string;
  name: string;
  description: string;
  category: 'breathing' | 'cognitive' | 'behavioral' | 'grounding' | 'emotional' | 'social';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration_minutes: number;
  instructions: string;
  icon: string | null;
  track_id: string | null;
};

export type PracticeLog = {
  id: string;
  skill_id: string;
  practiced_at: string;
  duration_seconds: number | null;
  notes: string | null;
  confidence_rating: number | null;
};

export type Streak = {
  current_streak: number;
  longest_streak: number;
  last_practice_date: string | null;
};

const NO_SKILLS: Skill[] = [];

export function useSkillPractice() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useTranslation('skills');
  const { logCompletion, logOutcome } = useActionCompletion();

  // Fetch all skills
  const { data: everySkill = NO_SKILLS, isLoading: isLoadingSkills } = useQuery({
    queryKey: ['skills'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('skill_library')
        .select('*')
        .eq('is_active', true)
        .order('category', { ascending: true })
        .order('difficulty', { ascending: true });

      if (error) throw error;
      return data as Skill[];
    }
  });

  // Replaced practices are not listed; `everySkill` still names and opens them.
  const skills = useMemo(() => everySkill.filter(isListedPractice), [everySkill]);

  // Fetch user's practice logs
  const { data: practiceLogs = [], isLoading: isLoadingLogs } = useQuery({
    queryKey: ['practice-logs', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('skill_practice_log')
        .select('*')
        .order('practiced_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      return data as PracticeLog[];
    },
    enabled: !!user
  });

  // Fetch user's streak
  const { data: streak, isLoading: isLoadingStreak } = useQuery({
    queryKey: ['practice-streak', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('skill_practice_streaks')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      return data as Streak | null;
    },
    enabled: !!user
  });

  // Log a practice session
  const logPractice = useMutation({
    mutationFn: async ({
      skillId,
      durationSeconds,
      notes,
      confidenceRating
    }: {
      skillId: string;
      durationSeconds?: number;
      notes?: string;
      confidenceRating?: number;
    }) => {
      if (!user) throw new Error('Must be logged in');

      // Insert practice log
      const { error: logError } = await supabase
        .from('skill_practice_log')
        .insert({
          user_id: user.id,
          skill_id: skillId,
          duration_seconds: durationSeconds,
          notes,
          confidence_rating: confidenceRating
        });

      if (logError) throw logError;

      // Record it in the shared wellbeing history too — every caller of
      // logPractice (SkillLibrary, the practice modal, the dashboard
      // suggestion) inherits this for free. Best-effort: never blocks the
      // practice log itself.
      const skill = everySkill.find((s) => s.id === skillId);
      void logCompletion({
        actionTitle: skill?.name ?? 'Skill practice',
        actionSource: 'skill',
        sourceId: skillId,
        checkinId: null,
        focusArea: skill?.category ?? null,
      }).then((completionId) => {
        if (completionId && typeof confidenceRating === 'number') {
          void logOutcome(completionId, { foundHelpful: confidenceRating >= 6 });
        }
      });

      // Update streak
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

      // Get current streak
      const { data: currentStreak } = await supabase
        .from('skill_practice_streaks')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (currentStreak) {
        let newStreak = currentStreak.current_streak;
        
        if (currentStreak.last_practice_date === yesterday) {
          newStreak = currentStreak.current_streak + 1;
        } else if (currentStreak.last_practice_date !== today) {
          newStreak = 1;
        }

        const { error: updateError } = await supabase
          .from('skill_practice_streaks')
          .update({
            current_streak: newStreak,
            longest_streak: Math.max(newStreak, currentStreak.longest_streak),
            last_practice_date: today
          })
          .eq('user_id', user.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('skill_practice_streaks')
          .insert({
            user_id: user.id,
            current_streak: 1,
            longest_streak: 1,
            last_practice_date: today
          });

        if (insertError) throw insertError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['practice-logs'] });
      queryClient.invalidateQueries({ queryKey: ['practice-streak'] });
      toast({
        title: t('toasts.practiceLoggedTitle'),
        description: t('toasts.practiceLoggedDescription')
      });
    },
    onError: (error) => {
      console.error('Error logging practice:', error);
      toast({
        variant: "destructive",
        title: t('toasts.logErrorTitle'),
        description: t('toasts.logErrorDescription')
      });
    }
  });

  // Get suggested skill based on user context
  const getSuggestedSkill = useCallback(() => {
    if (!skills.length) return null;

    // Simple suggestion logic - can be enhanced with check in data
    const hour = new Date().getHours();
    
    // Morning: grounding/breathing
    if (hour < 12) {
      const morningSkills = skills.filter(s => 
        s.category === 'breathing' || s.category === 'grounding'
      );
      if (morningSkills.length) {
        return morningSkills[Math.floor(Math.random() * morningSkills.length)];
      }
    }
    
    // Afternoon: cognitive/behavioral
    if (hour < 18) {
      const afternoonSkills = skills.filter(s => 
        s.category === 'cognitive' || s.category === 'behavioral'
      );
      if (afternoonSkills.length) {
        return afternoonSkills[Math.floor(Math.random() * afternoonSkills.length)];
      }
    }
    
    // Evening: emotional/grounding
    const eveningSkills = skills.filter(s => 
      s.category === 'emotional' || s.category === 'grounding'
    );
    if (eveningSkills.length) {
      return eveningSkills[Math.floor(Math.random() * eveningSkills.length)];
    }

    // Fallback to random beginner skill
    const beginnerSkills = skills.filter(s => s.difficulty === 'beginner');
    return beginnerSkills[Math.floor(Math.random() * beginnerSkills.length)] || skills[0];
  }, [skills]);

  // Get practice count for a skill
  const getSkillPracticeCount = useCallback((skillId: string) => {
    return practiceLogs.filter(log => log.skill_id === skillId).length;
  }, [practiceLogs]);

  // Get last confidence rating for a skill
  const getSkillConfidence = useCallback((skillId: string) => {
    const skillLogs = practiceLogs.filter(log => 
      log.skill_id === skillId && log.confidence_rating
    );
    if (!skillLogs.length) return null;
    return skillLogs[0].confidence_rating;
  }, [practiceLogs]);

  return {
    skills,
    everySkill,
    practiceLogs,
    streak,
    isLoading: isLoadingSkills || isLoadingLogs || isLoadingStreak,
    logPractice: logPractice.mutate,
    isLoggingPractice: logPractice.isPending,
    getSuggestedSkill,
    getSkillPracticeCount,
    getSkillConfidence
  };
}
