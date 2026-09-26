import { useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { ensureLocaleLoaded } from '@/i18n';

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

        if (prefs?.language && prefs.language !== i18n.language) {
          i18n.changeLanguage(prefs.language);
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
    
    // Load the words first, then switch, so the screen changes in one go.
    await ensureLocaleLoaded(langCode);
    await i18n.changeLanguage(langCode);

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
