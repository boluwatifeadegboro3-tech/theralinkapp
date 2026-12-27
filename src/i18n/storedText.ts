import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { appLanguageOf } from '@/lib/languages';
import { storedText, type EmailWords } from '../../supabase/functions/_shared/email-say';

// The same translations the emails use, one file per language, fetched only
// when a list of notifications is on screen.
const files = import.meta.glob<{ default: EmailWords }>([
  '../../supabase/functions/_shared/email-words/*.ts',
  '!../../supabase/functions/_shared/email-words/index.ts',
]);

/** Notifications are saved in English. Shows ours in the reader's language, and people's own words as they are. */
export function useStoredText(): (text: string) => string {
  const { i18n } = useTranslation();
  const language = appLanguageOf(i18n.language);
  const [loaded, setLoaded] = useState<{ language: string; words: EmailWords } | null>(null);

  useEffect(() => {
    const file = files[`../../supabase/functions/_shared/email-words/${language}.ts`];
    if (!file) return;
    let current = true;
    // If the words cannot be fetched, the English that was saved still shows.
    file().then((m) => { if (current) setLoaded({ language, words: m.default }); }, () => undefined);
    return () => { current = false; };
  }, [language]);

  return useCallback(
    (text) => (loaded?.language === language ? storedText(text, loaded.words, language) : text),
    [loaded, language],
  );
}
