import { useState, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { startOfDay, subDays, differenceInDays } from 'date-fns';
import { format } from '@/lib/dateFormat';
export interface ReportData {
  period: {
    start: Date;
    end: Date;
    days: number;
  };
  mood: {
    average: number;
    trend: 'up' | 'down' | 'stable';
    checkInCount: number;
    bestDay: string | null;
    worstDay: string | null;
  };
  stress: {
    average: number;
    trend: 'up' | 'down' | 'stable';
  };
  tracks: {
    name: string;
    modulesCompleted: number;
    isActive: boolean;
  }[];
  skills: {
    name: string;
    practiceCount: number;
    category: string;
  }[];
  achievements: {
    name: string;
    unlockedAt: string;
    icon: string;
  }[];
  journalEntries: number;
  circlesJoined: number;
  clinicalAssessments: {
    type: 'phq9' | 'gad7' | 'who5';
    latestScore: number;
    maxScore: number;
    severity: string;
    trend: 'improving' | 'worsening' | 'stable' | null;
    count: number;
    isInverted?: boolean; // For WHO-5 where higher is better
  }[];
}

export function useProgressReport() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<ReportData | null>(null);

  const generateReport = async (days: number = 30) => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const endDate = new Date();
      const startDate = subDays(endDate, days);

      // Fetch all data in parallel
      const [
        checkInsResult,
        moduleCompletionsResult,
        trackProgressResult,
        skillPracticeResult,
        achievementsResult,
        circleMembersResult,
        tracksResult,
        skillsResult,
        clinicalAssessmentsResult,
      ] = await Promise.all([
        // Check-ins
        supabase
          .from('check_ins')
          .select('id, mood_int, stress_int, created_at, reflection_text')
          .eq('user_id', user.id)
          .gte('created_at', startDate.toISOString())
          .order('created_at', { ascending: true }),

        // Module completions
        supabase
          .from('module_completions')
          .select('id, module_id, completed_at')
          .eq('user_id', user.id)
          .gte('completed_at', startDate.toISOString()),

        // Track progress
        supabase
          .from('user_track_progress')
          .select('id, track_id, is_active')
          .eq('user_id', user.id),

        // Skill practice
        supabase
          .from('skill_practice_log')
          .select('id, skill_id, practiced_at')
          .eq('user_id', user.id)
          .gte('practiced_at', startDate.toISOString()),

        // Achievements
        supabase
          .from('user_achievements')
          .select('id, unlocked_at, achievement:achievements(name, icon)')
          .eq('user_id', user.id)
          .gte('unlocked_at', startDate.toISOString()),

        // Circle memberships
        supabase
          .from('circle_members')
          .select('id, circle_id, status')
          .eq('user_id', user.id)
          .eq('status', 'active'),

        // Tracks metadata
        supabase.from('tracks').select('id, name'),

        // Skills metadata
        supabase.from('skill_library').select('id, name, category'),

        // Clinical assessments
        supabase
          .from('clinical_assessments')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
      ]);

      const checkIns = checkInsResult.data || [];
      const moduleCompletions = moduleCompletionsResult.data || [];
      const trackProgress = trackProgressResult.data || [];
      const skillPractice = skillPracticeResult.data || [];
      const achievements = achievementsResult.data || [];
      const circleMembers = circleMembersResult.data || [];
      const tracks = tracksResult.data || [];
      const skills = skillsResult.data || [];
      const clinicalAssessments = clinicalAssessmentsResult.data || [];

      // Calculate mood stats
      const moodValues = checkIns.map(c => c.mood_int);
      const avgMood = moodValues.length > 0
        ? moodValues.reduce((a, b) => a + b, 0) / moodValues.length
        : 0;

      // Calculate stress stats
      const stressValues = checkIns.map(c => c.stress_int);
      const avgStress = stressValues.length > 0
        ? stressValues.reduce((a, b) => a + b, 0) / stressValues.length
        : 0;

      // Calculate trends (compare first half to second half)
      const midpoint = Math.floor(checkIns.length / 2);
      const firstHalfMood = moodValues.slice(0, midpoint);
      const secondHalfMood = moodValues.slice(midpoint);
      const firstHalfAvg = firstHalfMood.length > 0
        ? firstHalfMood.reduce((a, b) => a + b, 0) / firstHalfMood.length
        : 0;
      const secondHalfAvg = secondHalfMood.length > 0
        ? secondHalfMood.reduce((a, b) => a + b, 0) / secondHalfMood.length
        : 0;
      
      const moodTrend = secondHalfAvg > firstHalfAvg + 0.3 ? 'up' 
        : secondHalfAvg < firstHalfAvg - 0.3 ? 'down' 
        : 'stable';

      const firstHalfStress = stressValues.slice(0, midpoint);
      const secondHalfStress = stressValues.slice(midpoint);
      const firstHalfStressAvg = firstHalfStress.length > 0
        ? firstHalfStress.reduce((a, b) => a + b, 0) / firstHalfStress.length
        : 0;
      const secondHalfStressAvg = secondHalfStress.length > 0
        ? secondHalfStress.reduce((a, b) => a + b, 0) / secondHalfStress.length
        : 0;
      
      // For stress, lower is better, so invert the trend
      const stressTrend = secondHalfStressAvg < firstHalfStressAvg - 0.3 ? 'up'
        : secondHalfStressAvg > firstHalfStressAvg + 0.3 ? 'down'
        : 'stable';

      // Find best/worst days
      let bestDay: string | null = null;
      let worstDay: string | null = null;
      if (checkIns.length > 0) {
        const sortedByMood = [...checkIns].sort((a, b) => b.mood_int - a.mood_int);
        bestDay = format(new Date(sortedByMood[0].created_at), 'EEEE, MMM d');
        worstDay = format(new Date(sortedByMood[sortedByMood.length - 1].created_at), 'EEEE, MMM d');
      }

      // Process tracks
      const trackData = trackProgress.map(tp => {
        const track = tracks.find(t => t.id === tp.track_id);
        const completedModules = moduleCompletions.filter(mc => {
          // We don't have track_id on module_completions, so count all
          return true;
        }).length;
        
        return {
          name: track?.name || 'Unknown Track',
          modulesCompleted: completedModules,
          isActive: tp.is_active || false,
        };
      });

      // Process skills
      const skillCounts: Record<string, number> = {};
      skillPractice.forEach(sp => {
        skillCounts[sp.skill_id] = (skillCounts[sp.skill_id] || 0) + 1;
      });

      const skillData = Object.entries(skillCounts)
        .map(([skillId, count]) => {
          const skill = skills.find(s => s.id === skillId);
          return {
            name: skill?.name || 'Unknown Skill',
            practiceCount: count,
            category: skill?.category || 'General',
          };
        })
        .sort((a, b) => b.practiceCount - a.practiceCount);

      // Process achievements
      const achievementData = achievements.map(a => ({
        name: (a.achievement as any)?.name || 'Achievement',
        unlockedAt: format(new Date(a.unlocked_at!), 'MMM d, yyyy'),
        icon: (a.achievement as any)?.icon || '🏆',
      }));

      // Count journal entries (check ins with reflection text)
      const journalEntries = checkIns.filter(c => c.reflection_text && c.reflection_text.length > 0).length;

      // Process clinical assessments
      const processAssessmentType = (type: 'phq9' | 'gad7' | 'who5') => {
        const typeAssessments = clinicalAssessments.filter((a: any) => a.assessment_type === type);
        if (typeAssessments.length === 0) return null;

        const latest = typeAssessments[0] as any;
        const maxScore = type === 'phq9' ? 27 : type === 'gad7' ? 21 : 25;
        const isInverted = type === 'who5';
        
        let trend: 'improving' | 'worsening' | 'stable' | null = null;
        if (typeAssessments.length >= 2) {
          const prev = typeAssessments[1] as any;
          const diff = latest.total_score - prev.total_score;
          // For WHO-5, positive diff = improving; for others, negative diff = improving
          if (isInverted) {
            trend = diff > 2 ? 'improving' : diff < -2 ? 'worsening' : 'stable';
          } else {
            trend = diff < -2 ? 'improving' : diff > 2 ? 'worsening' : 'stable';
          }
        }

        return {
          type,
          latestScore: latest.total_score,
          maxScore,
          severity: latest.severity.replace('_', ' '),
          trend,
          count: typeAssessments.length,
          isInverted,
        };
      };

      const clinicalData = [
        processAssessmentType('phq9'),
        processAssessmentType('gad7'),
        processAssessmentType('who5'),
      ].filter(Boolean) as ReportData['clinicalAssessments'];

      const data: ReportData = {
        period: {
          start: startDate,
          end: endDate,
          days,
        },
        mood: {
          average: avgMood,
          trend: moodTrend,
          checkInCount: checkIns.length,
          bestDay,
          worstDay,
        },
        stress: {
          average: avgStress,
          trend: stressTrend,
        },
        tracks: trackData,
        skills: skillData.slice(0, 10), // Top 10 skills
        achievements: achievementData,
        journalEntries,
        circlesJoined: circleMembers.length,
        clinicalAssessments: clinicalData,
      };

      setReportData(data);
      return data;
    } catch (err: any) {
      setError(err.message || 'Failed to generate report');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    reportData,
    loading,
    error,
    generateReport,
  };
}
