import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { supportedLanguageCodes, isRtlLanguage } from '@/lib/languages';

// Eagerly bundle English only — it's the fallback and default for most users.
// All other locales are dynamically imported on demand to keep the initial
// JS payload small (massive landing-page perf win).
import en from './resources/en';

const namespaces = [
  'common', 'landing', 'auth', 'dashboard', 'settings', 'tracks', 'circles',
  'skills', 'help', 'therapist', 'admin', 'moderator', 'enterprise',
  'subscription', 'achievements', 'assessments', 'support', 'emergency', 'tools',
  'moments', 'layout', 'communication', 'findSupport', 'lifeExperiences', 'legal',
];

// Map of code -> dynamic loader. Keep keys in sync with supportedLanguageCodes.
const lazyLocaleLoaders: Record<string, () => Promise<{ default: any }>> = {
  es: () => import('./resources/es'),
  fr: () => import('./resources/fr'),
  ar: () => import('./resources/ar'),
  de: () => import('./resources/de'),
  pt: () => import('./resources/pt'),
  zh: () => import('./resources/zh'),
  hi: () => import('./resources/hi'),
  ja: () => import('./resources/ja'),
  ko: () => import('./resources/ko'),
  ru: () => import('./resources/ru'),
  tr: () => import('./resources/tr'),
  it: () => import('./resources/it'),
  nl: () => import('./resources/nl'),
  id: () => import('./resources/id'),
  vi: () => import('./resources/vi'),
  th: () => import('./resources/th'),
  pl: () => import('./resources/pl'),
  uk: () => import('./resources/uk'),
};

const loadedLocales = new Set<string>(['en']);

export async function ensureLocaleLoaded(lng: string) {
  if (!lng || loadedLocales.has(lng)) return;
  const loader = lazyLocaleLoaders[lng];
  if (!loader) return;
  try {
    const mod = await loader();
    const bundle = mod.default || mod;
    Object.entries(bundle).forEach(([ns, value]) => {
      i18n.addResourceBundle(lng, ns, value as any, true, true);
    });
    loadedLocales.add(lng);
    // Re-render the current screen straight away in the newly loaded
    // language, instead of waiting for the next navigation.
    if (i18n.language?.split('-')[0] === lng) {
      i18n.emit('languageChanged', i18n.language);
    }
  } catch {
    // Fallback silently to English on load failure
  }
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en },
    fallbackLng: 'en',
    supportedLngs: supportedLanguageCodes,
    // Browser languages arrive as regional codes (en-GB, pt-BR, fr-CA). Strip
    // the region so the device language is honoured out of the box instead of
    // silently falling back to English.
    load: 'languageOnly',
    nonExplicitSupportedLngs: true,
    ns: namespaces,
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

// Load the detected language (if not English) right after init so the UI
// settles into the correct locale without blocking the initial bundle.
if (i18n.language && i18n.language !== 'en') {
  ensureLocaleLoaded(i18n.language.split('-')[0]);
}

// Update document direction + lazy-load locale on language changes
i18n.on('languageChanged', (lng) => {
  const isRtl = isRtlLanguage(lng);
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  document.documentElement.lang = lng;
  ensureLocaleLoaded(lng.split('-')[0]);
});

// Set initial direction
const isRtl = isRtlLanguage(i18n.language);
document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
document.documentElement.lang = i18n.language;

export default i18n;
