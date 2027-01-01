import { useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { ensureLocaleLoaded } from '@/i18n';
import { chosenAccountLanguage } from '@/lib/languages';

/**
 * Custom hook to sync language preference with database for logged-in users.
 * Falls back to localStorage for guests.
 */
export function useLanguageSync() {
  const { i18n } = useTranslation();
  const { user } = useAuth();

  // Load language from database on auth
  useEffect(() => {
    const loadLanguageFromDB = async () => {
      if (!user) return;

      try {
        const { data: prefs } = await supabase
          .from('user_preferences')
          .select('language')
          .eq('user_id', user.id)
          .maybeSingle();

        // A language chosen on this device (e.g. on the landing page before
        // signing in) wins over the saved account setting, and is saved back.
        const local = localStorage.getItem('theralink_language');
        if (local && local !== prefs?.language) {
          await supabase
            .from('user_preferences')
            .upsert({ user_id: user.id, language: local }, { onConflict: 'user_id' });
          if (local !== i18n.language) {
            await ensureLocaleLoaded(local);
            i18n.changeLanguage(local);
          }
          return;
        }

        const chosen = chosenAccountLanguage(prefs?.language);
        if (chosen && chosen !== i18n.language) {
          await ensureLocaleLoaded(chosen);
          i18n.changeLanguage(chosen);
          localStorage.setItem('theralink_language', chosen);
          localStorage.setItem('theralink_language_explicit', '1');
        }
      } catch (error) {
        console.error('Failed to load language preference:', error);
      }
    };

    loadLanguageFromDB();
  }, [user, i18n]);

  // Save language to database
  const saveLanguage = useCallback(async (langCode: string) => {
    // Always save to localStorage for fallback
    localStorage.setItem('theralink_language', langCode);
    localStorage.setItem('theralink_language_explicit', '1');
    
    // Load the words first, then switch, so the screen changes in one go.
    await ensureLocaleLoaded(langCode);
    await i18n.changeLanguage(langCode);
    if (user) void import('@/hooks/useFocusActionPlan').then((m) => m.prepareFocusPlan(user.id, langCode)).catch(() => {});

    // If user is logged in, also save to database
    if (user) {
      try {
        // Upsert user preferences
        await supabase
          .from('user_preferences')
          .upsert(
            { user_id: user.id, language: langCode },
            { onConflict: 'user_id' }
          );
      } catch (error) {
        console.error('Failed to save language preference:', error);
      }
    }
  }, [user, i18n]);

  return { saveLanguage, currentLanguage: i18n.language };
}
