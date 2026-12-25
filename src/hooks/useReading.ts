import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { appLanguageOf } from '@/lib/languages';
import { isEnglish, readingStatus, readingVersion, subscribeToReading, translationOf, wantTranslation } from '@/lib/readingTranslation';

let showEnglish = false;
const tellers = new Set<() => void>();

/** The reader's choice to see the English original, kept while the app is open. */
function useShowEnglish(): [boolean, (on: boolean) => void] {
  const [, redraw] = useState(0);
  useEffect(() => {
    const tell = () => redraw((n) => n + 1);
    tellers.add(tell);
    return () => { tellers.delete(tell); };
  }, []);
  return [showEnglish, (on) => { showEnglish = on; tellers.forEach((tell) => tell()); }];
}

/**
 * `read(text)` gives a paragraph Theralink published in the person's language,
 * or its English until the translation arrives. See lib/readingTranslation.ts
 * for what may be passed in. `peek` does the same without asking for one.
 */
export function useReading() {
  const { i18n } = useTranslation();
  // Devices say 'fr-FR'; translations are made and saved for 'fr'.
  const language = appLanguageOf(i18n.language);
  const english = isEnglish(language);
  const [original, setOriginal] = useShowEnglish();
  const version = useSyncExternalStore(subscribeToReading, readingVersion, readingVersion);
  const wanted = useRef(new Set<string>());

  useEffect(() => {
    if (!english) wanted.current.forEach((text) => wantTranslation(language, text));
    wanted.current.clear();
  });

  const read = useCallback((text: string) => {
    if (english || !/[A-Za-z]{2}/.test(text)) return text;
    // eslint-disable-next-line react-hooks/refs -- only noted here; asked for after the page is drawn
    wanted.current.add(text);
    return original ? text : translationOf(language, text) ?? text;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: new translations have arrived
  }, [english, language, original, version]);

  const peek = useCallback((text: string) => (english ? text : translationOf(language, text) ?? text),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: new translations have arrived
    [english, language, version]);

  const isReady = useCallback((texts: string[]) => !english && !original && texts.every((text) => translationOf(language, text)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: new translations have arrived
    [english, language, original, version]);

  return { read, peek, isReady, language, english, original, setOriginal, status: readingStatus(language) };
}
