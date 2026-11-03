import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

interface CheckIn {
  mood_int: number;
  stress_int: number;
  feeling_tags: string[] | null;
  created_at: string;
}

interface TrackProgress {
  track_id: string;
  is_active: boolean;
  tracks: { name: string } | null;
}

interface ModuleCompletion {
  module_id: string;
  modules: { track_id: string; tracks: { id: string; name: string } | null } | null;
}

export interface UserContext {
  // From onboarding
  primaryGoals: string[];
  
  // Derived from check ins
  avgMood: number;
  avgStress: number;
  moodTrend: 'improving' | 'declining' | 'stable';
  dominantFeelings: string[];
  checkInFrequency: 'daily' | 'regular' | 'sporadic' | 'rare';
  
  // Derived from behavior
  activeTracks: string[];
  completedTracks: string[];
  preferredTools: string[];
  
  // Synthesized insights
  primaryStruggles: string[];
  strengthAreas: string[];
  recommendedFocus: string;
  
  // Loading state
  isLoading: boolean;
}

// Map goal IDs to readable labels
const GOAL_LABELS: Record<string, string> = {
  'anxiety': 'Anxiety & Worry',
  'stress': 'Stress & Burnout',
  'depression': 'Low Mood & Depression',
  'overthinking': 'Overthinking & Rumination',
  'relationships': 'Relationship Challenges',
  'self_worth': 'Self-Worth & Confidence',
  'focus': 'Focus & Productivity',
  'life_transitions': 'Life Transitions',
};

// Map goals to track keywords for matching
export const GOAL_TO_TRACK_MAP: Record<string, string[]> = {
  'anxiety': ['anxiety', 'worry', 'calm'],
  'stress': ['burnout', 'stress', 'balance'],
  'depression': ['mood', 'depression', 'self-worth'],
  'overthinking': ['overthinking', 'rumination', 'thoughts'],
  'relationships': ['relationship', 'conflict', 'communication', 'loneliness'],
  'self_worth': ['self-worth', 'confidence', 'loneliness'],
  'focus': ['focus', 'discipline', 'productivity'],
  'life_transitions': ['transitions', 'uncertainty', 'change'],
};

export function useUserContext(): UserContext {
  const { user, profile } = useAuth();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [trackProgress, setTrackProgress] = useState<TrackProgress[]>([]);
  const [moduleCompletions, setModuleCompletions] = useState<ModuleCompletion[]>([]);
  const [toolUsage, setToolUsage] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- guard-clause branch of an async fetch-on-mount effect; the rest of this effect awaits Supabase before setting state
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch all data in parallel
        const [checkInsRes, progressRes, completionsRes, toolsRes] = await Promise.all([
          supabase
            .from('check_ins')
            .select('mood_int, stress_int, feeling_tags, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(30),
          
          supabase
            .from('user_track_progress')
            .select('track_id, is_active, tracks(name)')
            .eq('user_id', user.id),
          
          supabase
            .from('module_completions')
            .select('module_id, modules(track_id, tracks(id, name))')
            .eq('user_id', user.id),
          
          supabase
            .from('user_tool_entries')
            .select('tool_type')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(20),
        ]);

        if (checkInsRes.data) setCheckIns(checkInsRes.data);
        if (progressRes.data) setTrackProgress(progressRes.data as TrackProgress[]);
        if (completionsRes.data) setModuleCompletions(completionsRes.data as ModuleCompletion[]);
        if (toolsRes.data) {
          const uniqueTools = [...new Set(toolsRes.data.map(t => t.tool_type))];
          setToolUsage(uniqueTools);
        }
      } catch (error) {
        console.error('Error fetching user context:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const context = useMemo<UserContext>(() => {
    // Primary goals from onboarding
    const primaryGoals = profile?.onboarding_goals || [];

    // Calculate mood and stress averages
    const avgMood = checkIns.length > 0
      ? checkIns.reduce((sum, c) => sum + c.mood_int, 0) / checkIns.length
      : 5;
    
    const avgStress = checkIns.length > 0
      ? checkIns.reduce((sum, c) => sum + c.stress_int, 0) / checkIns.length
      : 5;

    // Calculate mood trend (compare first half to second half of recent check ins)
    let moodTrend: 'improving' | 'declining' | 'stable' = 'stable';
    if (checkIns.length >= 4) {
      const midpoint = Math.floor(checkIns.length / 2);
      const recentHalf = checkIns.slice(0, midpoint);
      const olderHalf = checkIns.slice(midpoint);
      
      const recentAvg = recentHalf.reduce((sum, c) => sum + c.mood_int, 0) / recentHalf.length;
      const olderAvg = olderHalf.reduce((sum, c) => sum + c.mood_int, 0) / olderHalf.length;
      
      const diff = recentAvg - olderAvg;
      if (diff >= 0.5) moodTrend = 'improving';
      else if (diff <= -0.5) moodTrend = 'declining';
    }

    // Count feeling tags
    const tagCounts: Record<string, number> = {};
    checkIns.forEach(c => {
      c.feeling_tags?.forEach(tag => {
        const normalized = tag.toLowerCase();
        tagCounts[normalized] = (tagCounts[normalized] || 0) + 1;
      });
    });
    
    const dominantFeelings = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag]) => tag);

    // Determine check in frequency
    let checkInFrequency: 'daily' | 'regular' | 'sporadic' | 'rare' = 'rare';
    if (checkIns.length > 0) {
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const recentCheckIns = checkIns.filter(c => new Date(c.created_at) >= thirtyDaysAgo);
      
      if (recentCheckIns.length >= 25) checkInFrequency = 'daily';
      else if (recentCheckIns.length >= 12) checkInFrequency = 'regular';
      else if (recentCheckIns.length >= 4) checkInFrequency = 'sporadic';
    }

    // Get active and completed tracks
    const activeTracks = trackProgress
      .filter(tp => tp.is_active && tp.tracks?.name)
      .map(tp => tp.tracks!.name);
    
    const completedTrackIds = new Set<string>();
    moduleCompletions.forEach(mc => {
      if (mc.modules?.tracks?.id) {
        completedTrackIds.add(mc.modules.tracks.id);
      }
    });
    
    const completedTracks = Array.from(completedTrackIds)
      .map(id => {
        const completion = moduleCompletions.find(mc => mc.modules?.tracks?.id === id);
        return completion?.modules?.tracks?.name;
      })
      .filter(Boolean) as string[];

    // Synthesize primary struggles from goals + check in patterns
    const primaryStruggles: string[] = [];
    
    // Add struggles based on goals
    primaryGoals.forEach(goal => {
      if (GOAL_LABELS[goal]) {
        primaryStruggles.push(GOAL_LABELS[goal]);
      }
    });
    
    // Add struggles based on check in patterns
    const anxietyTags = ['anxious', 'worried', 'nervous', 'overwhelmed'];
    const sadTags = ['sad', 'hopeless', 'empty', 'low'];
    const stressTags = ['stressed', 'exhausted', 'burnout', 'tired'];
    
    if (anxietyTags.some(t => dominantFeelings.includes(t)) && !primaryStruggles.includes('Anxiety & Worry')) {
      primaryStruggles.push('Anxiety & Worry');
    }
    if (sadTags.some(t => dominantFeelings.includes(t)) && !primaryStruggles.includes('Low Mood & Depression')) {
      primaryStruggles.push('Low Mood & Depression');
    }
    if (stressTags.some(t => dominantFeelings.includes(t)) && !primaryStruggles.includes('Stress & Burnout')) {
      primaryStruggles.push('Stress & Burnout');
    }

    // Determine strength areas
    const strengthAreas: string[] = [];
    if (checkInFrequency === 'daily' || checkInFrequency === 'regular') {
      strengthAreas.push('Consistent check ins');
    }
    if (completedTracks.length >= 1) {
      strengthAreas.push('Completed tracks');
    }
    if (toolUsage.length >= 3) {
      strengthAreas.push('Active tool usage');
    }
    if (moodTrend === 'improving') {
      strengthAreas.push('Improving mood trend');
    }

    // Determine recommended focus
    let recommendedFocus = 'General wellness';
    if (moodTrend === 'declining') {
      recommendedFocus = 'Mood support';
    } else if (avgStress >= 7) {
      recommendedFocus = 'Stress management';
    } else if (primaryGoals.length > 0) {
      recommendedFocus = GOAL_LABELS[primaryGoals[0]] || 'General wellness';
    } else if (dominantFeelings.some(f => anxietyTags.includes(f))) {
      recommendedFocus = 'Anxiety management';
    }

    return {
      primaryGoals,
      avgMood,
      avgStress,
      moodTrend,
      dominantFeelings,
      checkInFrequency,
      activeTracks,
      completedTracks,
      preferredTools: toolUsage,
      primaryStruggles,
      strengthAreas,
      recommendedFocus,
      isLoading,
    };
  }, [profile, checkIns, trackProgress, moduleCompletions, toolUsage, isLoading]);

  return context;
}

// Helper function to get goal label
export function getGoalLabel(goalId: string): string {
  return GOAL_LABELS[goalId] || goalId;
}
