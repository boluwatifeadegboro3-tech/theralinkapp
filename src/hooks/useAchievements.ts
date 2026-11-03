import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  requirement_type: string;
  requirement_value: number;
}

export interface UserAchievement {
  id: string;
  achievement_id: string;
  unlocked_at: string;
  achievement?: Achievement;
}

export function useAchievements() {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [newlyUnlocked, setNewlyUnlocked] = useState<Achievement | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAchievements = useCallback(async () => {
    if (!user) return;

    const [{ data: allAchievements }, { data: userUnlocked }] = await Promise.all([
      supabase.from('achievements').select('*'),
      supabase
        .from('user_achievements')
        .select('*, achievement:achievements(*)')
        .eq('user_id', user.id),
    ]);

    if (allAchievements) setAchievements(allAchievements);
    if (userUnlocked) setUserAchievements(userUnlocked);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchAchievements();
  }, [fetchAchievements]);

  const unlockAchievement = useCallback(async (achievementId: string) => {
    if (!user) return false;

    // Check if already unlocked
    const alreadyUnlocked = userAchievements.some(ua => ua.achievement_id === achievementId);
    if (alreadyUnlocked) return false;

    const { data: granted, error } = await supabase
      .rpc('grant_achievement', { _achievement_id: achievementId });

    if (error) {
      console.error('Failed to unlock achievement:', error);
      return false;
    }

    if (!granted) {
      // Server-side validation rejected the grant (requirement not met)
      return false;
    }

    const achievement = achievements.find(a => a.id === achievementId);
    if (achievement) {
      setNewlyUnlocked(achievement);
      setUserAchievements(prev => [...prev, { 
        id: crypto.randomUUID(), 
        achievement_id: achievementId, 
        unlocked_at: new Date().toISOString(),
        achievement 
      }]);
    }

    return true;
  }, [user, achievements, userAchievements]);

  const checkAndUnlockAchievements = useCallback(async (stats: {
    checkinCount?: number;
    checkinStreak?: number;
    moduleCount?: number;
    trackComplete?: number;
    circleJoin?: number;
    skillCount?: number;
    skillPractice?: number;
    morningCheckin?: boolean;
    eveningCheckin?: boolean;
  }) => {
    if (!user || achievements.length === 0) return;

    for (const achievement of achievements) {
      const alreadyUnlocked = userAchievements.some(ua => ua.achievement_id === achievement.id);
      if (alreadyUnlocked) continue;

      let shouldUnlock = false;

      switch (achievement.requirement_type) {
        case 'checkin_count':
          shouldUnlock = (stats.checkinCount || 0) >= achievement.requirement_value;
          break;
        case 'checkin_streak':
          shouldUnlock = (stats.checkinStreak || 0) >= achievement.requirement_value;
          break;
        case 'module_count':
          shouldUnlock = (stats.moduleCount || 0) >= achievement.requirement_value;
          break;
        case 'track_complete':
          shouldUnlock = (stats.trackComplete || 0) >= achievement.requirement_value;
          break;
        case 'circle_join':
          shouldUnlock = (stats.circleJoin || 0) >= achievement.requirement_value;
          break;
        case 'skill_count':
          shouldUnlock = (stats.skillCount || 0) >= achievement.requirement_value;
          break;
        case 'skill_practice':
          shouldUnlock = (stats.skillPractice || 0) >= achievement.requirement_value;
          break;
        case 'morning_checkin':
          shouldUnlock = !!stats.morningCheckin;
          break;
        case 'evening_checkin':
          shouldUnlock = !!stats.eveningCheckin;
          break;
      }

      if (shouldUnlock) {
        await unlockAchievement(achievement.id);
        break; // Only unlock one at a time
      }
    }
  }, [user, achievements, userAchievements, unlockAchievement]);

  const isUnlocked = useCallback((achievementId: string) => {
    return userAchievements.some(ua => ua.achievement_id === achievementId);
  }, [userAchievements]);

  const dismissNewlyUnlocked = () => setNewlyUnlocked(null);

  return {
    achievements,
    userAchievements,
    newlyUnlocked,
    loading,
    unlockAchievement,
    checkAndUnlockAchievements,
    isUnlocked,
    dismissNewlyUnlocked,
    refetch: fetchAchievements,
  };
}
