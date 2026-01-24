import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuthSafe } from '@/lib/auth';
import { 
  getPendingCheckIns, 
  markCheckInSynced, 
  deletePendingCheckIn,
  cacheCheckIns,
  cacheSkills,
  cacheEmergencyExercises,
} from '@/lib/offlineStorage';
import { useToast } from '@/hooks/use-toast';

// Emergency exercise data to cache
const EMERGENCY_EXERCISES = [
  {
    type: 'breathing' as const,
    steps: [
      { instruction: 'Breathe in slowly...', duration: 4, breatheIn: true },
      { instruction: 'Hold...', duration: 4, hold: true },
      { instruction: 'Breathe out slowly...', duration: 6, breatheOut: true },
      { instruction: 'Breathe in slowly...', duration: 4, breatheIn: true },
      { instruction: 'Hold...', duration: 4, hold: true },
      { instruction: 'Breathe out slowly...', duration: 6, breatheOut: true },
      { instruction: 'Breathe in slowly...', duration: 4, breatheIn: true },
      { instruction: 'Hold...', duration: 4, hold: true },
      { instruction: 'Breathe out slowly...', duration: 6, breatheOut: true },
      { instruction: 'You are safe. You are here.', duration: 4 },
    ],
  },
  {
    type: 'grounding' as const,
    steps: [
      { instruction: 'Look around. Name 5 things you can see.', duration: 10 },
      { instruction: 'Touch something near you. Notice 4 textures.', duration: 8 },
      { instruction: 'Listen. Notice 3 sounds around you.', duration: 8 },
      { instruction: 'Notice 2 things you can smell.', duration: 6 },
      { instruction: 'Notice 1 thing you can taste.', duration: 5 },
      { instruction: 'You are grounded. You are present.', duration: 4 },
    ],
  },
  {
    type: 'body-scan' as const,
    steps: [
      { instruction: 'Feel your feet on the ground.', duration: 5 },
      { instruction: 'Relax your legs. Let them be heavy.', duration: 5 },
      { instruction: 'Soften your belly. Release tension.', duration: 5 },
      { instruction: 'Drop your shoulders down.', duration: 5 },
      { instruction: 'Unclench your jaw.', duration: 4 },
      { instruction: 'Relax your forehead.', duration: 4 },
      { instruction: 'Your body is settling.', duration: 5 },
    ],
  },
];

export function useOfflineSync() {
  const auth = useAuthSafe();
  const user = auth?.user;
  const { toast } = useToast();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // Track online status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Trigger sync when coming back online
      syncPendingData();
    };
    
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check for pending items
  useEffect(() => {
    checkPendingItems();
  }, []);

  const checkPendingItems = async () => {
    try {
      const pending = await getPendingCheckIns();
      setPendingCount(pending.length);
    } catch (err) {
      console.error('Failed to check pending items:', err);
    }
  };

  // Sync pending data when online
  const syncPendingData = useCallback(async () => {
    if (!user || !isOnline || isSyncing) return;

    setIsSyncing(true);

    try {
      const pendingCheckIns = await getPendingCheckIns();
      
      if (pendingCheckIns.length === 0) {
        setIsSyncing(false);
        return;
      }

      let syncedCount = 0;
      
      for (const checkIn of pendingCheckIns) {
        try {
          const { error } = await supabase.from('check_ins').insert({
            user_id: user.id,
            mood_int: checkIn.mood_int,
            stress_int: checkIn.stress_int,
            reflection_text: checkIn.reflection_text,
            feeling_tags: checkIn.feeling_tags,
            created_at: checkIn.created_at,
          });

          if (!error) {
            await deletePendingCheckIn(checkIn.id);
            syncedCount++;
          } else {
            console.error('Failed to sync check-in:', error);
            await markCheckInSynced(checkIn.id); // Mark as attempted
          }
        } catch (err) {
          console.error('Error syncing check-in:', err);
        }
      }

      if (syncedCount > 0) {
        toast({
          title: 'Data synced',
          description: `${syncedCount} check-in(s) synced successfully.`,
        });
      }

      await checkPendingItems();
    } catch (err) {
      console.error('Sync failed:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [user, isOnline, isSyncing, toast]);

  // Prefetch and cache data for offline use
  const prefetchForOffline = useCallback(async () => {
    if (!user) return;

    try {
      // Cache emergency exercises (static data)
      await cacheEmergencyExercises(EMERGENCY_EXERCISES.map(e => ({ ...e, cachedAt: Date.now() })));

      // Fetch and cache skills
      const { data: skills } = await supabase
        .from('skill_library')
        .select('id, name, description, category, instructions, icon, difficulty, duration_minutes')
        .eq('is_active', true);

      if (skills) {
        await cacheSkills(skills.map(s => ({
          ...s,
          icon: s.icon || null,
          cachedAt: Date.now(),
        })));
      }

      // Fetch and cache recent check-ins
      const { data: checkIns } = await supabase
        .from('check_ins')
        .select('id, mood_int, stress_int, reflection_text, feeling_tags, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(14);

      if (checkIns) {
        await cacheCheckIns(checkIns);
      }

      console.log('Offline data prefetched successfully');
    } catch (err) {
      console.error('Failed to prefetch offline data:', err);
    }
  }, [user]);

  // Prefetch on mount if online
  useEffect(() => {
    if (isOnline && user) {
      prefetchForOffline();
    }
  }, [isOnline, user, prefetchForOffline]);

  return {
    isOnline,
    isSyncing,
    pendingCount,
    syncPendingData,
    prefetchForOffline,
  };
}
