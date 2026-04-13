import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { supportedLanguageCodes, isRtlLanguage } from '@/lib/languages';

import en from './resources/en';
import es from './resources/es';
import fr from './resources/fr';
import ar from './resources/ar';
import de from './resources/de';
import pt from './resources/pt';
import zh from './resources/zh';
import hi from './resources/hi';
import ja from './resources/ja';
import ko from './resources/ko';
import ru from './resources/ru';
import tr from './resources/tr';
import it from './resources/it';
import nl from './resources/nl';
import id from './resources/id';

export const resources = {
  en, es, fr, ar, de, pt, zh, hi, ja, ko, ru, tr, it, nl, id,
} as const;

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: supportedLanguageCodes,
    ns: ['common', 'landing', 'auth', 'dashboard', 'settings', 'tracks', 'circles', 'skills', 'help', 'therapist', 'admin', 'moderator', 'enterprise', 'subscription', 'achievements', 'assessments', 'support', 'emergency', 'tools'],
    defaultNS: 'common',
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'theralink_language',
    },
    interpolation: {
      escapeValue: false,
    },
  });

// Update document direction when language changes
i18n.on('languageChanged', (lng) => {
  const isRtl = isRtlLanguage(lng);
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  document.documentElement.lang = lng;
});

// Set initial direction
const isRtl = isRtlLanguage(i18n.language);
document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
document.documentElement.lang = i18n.language;

export default i18n;
