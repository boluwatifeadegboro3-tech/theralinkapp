import { isListedPractice } from '@/lib/retired';
import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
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

// Emergency exercise data to cache. Reuses the same instructions already
// translated for the /emergency sequencePage exercises, so offline users see
// the same text in their language instead of a hardcoded English duplicate.
function emergencyExercises(t: TFunction) {
  return [
    {
      type: 'breathing' as const,
      steps: [
        { instruction: t('emergency:sequencePage.breathing.breatheIn'), duration: 4, breatheIn: true },
        { instruction: t('emergency:sequencePage.breathing.hold'), duration: 4, hold: true },
        { instruction: t('emergency:sequencePage.breathing.breatheOut'), duration: 6, breatheOut: true },
        { instruction: t('emergency:sequencePage.breathing.breatheIn'), duration: 4, breatheIn: true },
        { instruction: t('emergency:sequencePage.breathing.hold'), duration: 4, hold: true },
        { instruction: t('emergency:sequencePage.breathing.breatheOut'), duration: 6, breatheOut: true },
        { instruction: t('emergency:sequencePage.breathing.breatheIn'), duration: 4, breatheIn: true },
        { instruction: t('emergency:sequencePage.breathing.hold'), duration: 4, hold: true },
        { instruction: t('emergency:sequencePage.breathing.breatheOut'), duration: 6, breatheOut: true },
        { instruction: t('emergency:sequencePage.breathing.safeHere'), duration: 4 },
      ],
    },
    {
      type: 'grounding' as const,
      steps: [
        { instruction: t('emergency:sequencePage.grounding.see'), duration: 10 },
        { instruction: t('emergency:sequencePage.grounding.touch'), duration: 8 },
        { instruction: t('emergency:sequencePage.grounding.listen'), duration: 8 },
        { instruction: t('emergency:sequencePage.grounding.smell'), duration: 6 },
        { instruction: t('emergency:sequencePage.grounding.taste'), duration: 5 },
        { instruction: t('emergency:sequencePage.grounding.groundedPresent'), duration: 4 },
      ],
    },
    {
      type: 'body-scan' as const,
      steps: [
        { instruction: t('emergency:sequencePage.bodyScan.feet'), duration: 5 },
        { instruction: t('emergency:sequencePage.bodyScan.legs'), duration: 5 },
        { instruction: t('emergency:sequencePage.bodyScan.belly'), duration: 5 },
        { instruction: t('emergency:sequencePage.bodyScan.shoulders'), duration: 5 },
        { instruction: t('emergency:sequencePage.bodyScan.jaw'), duration: 4 },
        { instruction: t('emergency:sequencePage.bodyScan.forehead'), duration: 4 },
        { instruction: t('emergency:sequencePage.bodyScan.settling'), duration: 5 },
      ],
    },
  ];
}

export function useOfflineSync() {
  const auth = useAuthSafe();
  const user = auth?.user;
  const { toast } = useToast();
  const { t } = useTranslation(['dashboard', 'emergency']);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const checkPendingItems = async () => {
    try {
      const pending = await getPendingCheckIns();
      setPendingCount(pending.length);
    } catch (err) {
      console.error('Failed to check pending items:', err);
    }
  };

  // Check for pending items
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside checkPendingItems run after its awaited call resolves, not synchronously in this effect
    checkPendingItems();
  }, []);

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
            console.error('Failed to sync check in:', error);
            await markCheckInSynced(checkIn.id); // Mark as attempted
          }
        } catch (err) {
          console.error('Error syncing check in:', err);
        }
      }

      if (syncedCount > 0) {
        toast({
          title: t('dashboard:offlineSync.dataSyncedTitle'),
          description: t('dashboard:offlineSync.dataSyncedDescription', { count: syncedCount }),
        });
      }

      await checkPendingItems();
    } catch (err) {
      console.error('Sync failed:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [user, isOnline, isSyncing, toast, t]);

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
    // syncPendingData closes over `user`, which starts null and only
    // resolves after the session loads - an empty dep array here would
    // permanently bind handleOnline to that first, pre-login closure, so
    // syncing on reconnect would silently never fire for a signed-in user.
  }, [syncPendingData]);

  // Prefetch and cache data for offline use
  const prefetchForOffline = useCallback(async () => {
    if (!user) return;

    try {
      // Cache emergency exercises (static data)
      await cacheEmergencyExercises(emergencyExercises(t).map(e => ({ ...e, cachedAt: Date.now() })));

      // Fetch and cache skills
      const { data: skills } = await supabase
        .from('skill_library')
        .select('id, name, description, category, instructions, icon, difficulty, duration_minutes')
        .eq('is_active', true);

      if (skills) {
        await cacheSkills(skills.filter(isListedPractice).map(s => ({
          ...s,
          icon: s.icon || null,
          cachedAt: Date.now(),
        })));
      }

      // Fetch and cache recent check ins
      const { data: checkIns } = await supabase
        .from('check_ins')
        .select('id, mood_int, stress_int, reflection_text, feeling_tags, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(14);

      if (checkIns) {
        await cacheCheckIns(checkIns);
      }
    } catch (err) {
      console.error('Failed to prefetch offline data:', err);
    }
  }, [user, t]);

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
