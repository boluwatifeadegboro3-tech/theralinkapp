import { phoneOrder } from '@/lib/phoneDirection';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { supportedLanguageCodes, isRtlLanguage, toAppLanguageCode } from '@/lib/languages';

// Only the English a first visit can show is bundled. The rest of English, and
// every other language, is fetched on demand to keep the first download small.
import firstScreens from './english/firstScreens';
import { applyOver, type TextTree } from './applyOver';

const namespaces = [
  'common', 'landing', 'auth', 'dashboard', 'settings', 'tracks', 'circles',
  'skills', 'help', 'therapist', 'admin', 'moderator', 'enterprise',
  'subscription', 'achievements', 'assessments', 'support', 'emergency', 'tools',
  'moments', 'layout', 'communication', 'findSupport', 'lifeExperiences', 'legal', 'plain',
];

// Map of code -> dynamic loader. Keep keys in sync with supportedLanguageCodes.
const lazyLocaleLoaders: Record<string, () => Promise<{ default: any }>> = {
  'en-US': () => import('./resources/en-US'),
  'pt-PT': () => import('./resources/pt-PT'),
  es: () => import('./resources/es'),
  fr: () => import('./resources/fr'),
  ar: () => import('./resources/ar'),
  he: () => import('./resources/he'),
  de: () => import('./resources/de'),
  pt: () => import('./resources/pt'),
  zh: () => import('./resources/zh'),
  'zh-TW': () => import('./resources/zh-TW'),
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
  bn: () => import('./resources/bn'),
  ur: () => import('./resources/ur'),
  sw: () => import('./resources/sw'),
  yo: () => import('./resources/yo'),
  ig: () => import('./resources/ig'),
  ha: () => import('./resources/ha'),
  sv: () => import('./resources/sv'),
  no: () => import('./resources/no'),
  da: () => import('./resources/da'),
  fi: () => import('./resources/fi'),
  el: () => import('./resources/el'),
  fa: () => import('./resources/fa'),
  ms: () => import('./resources/ms'),
  fil: () => import('./resources/fil'),
  te: () => import('./resources/te'),
  ne: () => import('./resources/ne'),
  ta: () => import('./resources/ta'),
};

const loadedLocales = new Set<string>(['en']);

// The longer half of each language: texts looked up by their English wording
// (see plain.tsx). It follows the first half, so a first visit shows its own
// language sooner.
const plainLoaders = import.meta.glob<{ default: Record<string, string> }>('./locales/*/plain.json');
const plainTexts = new Map<string, Promise<void>>();

function ensurePlainLoaded(code: string): Promise<void> {
  const loader = plainLoaders[`./locales/${code}/plain.json`];
  if (!loader) return Promise.resolve();
  const loading = plainTexts.get(code) ?? loader().then(({ default: texts }) => {
    i18n.addResourceBundle(code, 'plain', texts, false, true);
    redrawText(code);
  }).catch(() => {
    // Shown in English for now; the next page tries again.
    plainTexts.delete(code);
  });
  plainTexts.set(code, loading);
  return loading;
}

/** Settles once every text in the current language is here, or could not be fetched. */
export async function loadAllOfLanguage(): Promise<void> {
  const code = resolveLoaderCode(i18n.language || 'en');
  if (!code) return;
  await ensureLocaleLoaded(code);
  await ensurePlainLoaded(code);
}

// Text already on screen in a language is redrawn when more of it arrives.
function redrawText(code: string) {
  if (i18n.language === code || i18n.languages?.includes(code)) {
    i18n.emit('languageChanged', i18n.language);
  }
}

// US English is sent as its differences from English only (see
// usEnglishDifferences in vite.config.ts), so it is laid over whatever English
// has loaded, and again once the rest of English arrives.
let usEnglish: Record<string, TextTree> | null = null;
function applyUsEnglish() {
  if (!usEnglish) return;
  for (const ns of namespaces) {
    const english = i18n.getResourceBundle('en', ns);
    if (english) i18n.addResourceBundle('en-US', ns, applyOver(english, usEnglish[ns]), true, true);
  }
}

/** Adds more of the English text, in both its versions. */
export function addEnglish(texts: Record<string, TextTree>) {
  for (const [ns, value] of Object.entries(texts)) i18n.addResourceBundle('en', ns, value, true, true);
  applyUsEnglish();
}

let allEnglish: Promise<void> | null = null;
let allEnglishReady = false;

/** True once every English text is available. */
export const isAllEnglishLoaded = () => allEnglishReady;

/** Loads the English that is not part of the first download. A failed attempt can be tried again. */
export function loadAllEnglish(): Promise<void> {
  allEnglish ??= import('./english/otherScreens').then(({ default: rest }) => {
    addEnglish(rest);
    allEnglishReady = true;
    redrawText('en');
  }).catch((error) => {
    allEnglish = null;
    throw error;
  });
  return allEnglish;
}

// A detected browser language can carry a region we have no bundle for
// (e.g. 'fil-PH', 'sv-SE'). i18next resolves those through their base code,
// so load the base code's bundle. Split on '-' rather than slicing two
// letters, so 3-letter codes such as 'fil' resolve correctly.
function resolveLoaderCode(lng: string): string | null {
  const named = toAppLanguageCode(lng);
  if (lazyLocaleLoaders[named]) return named;
  const base = named.split('-')[0].toLowerCase();
  return lazyLocaleLoaders[base] ? base : null;
}

export async function ensureLocaleLoaded(lng: string) {
  if (!lng) return;
  const code = resolveLoaderCode(lng);
  if (!code || loadedLocales.has(code)) return;
  const loader = lazyLocaleLoaders[code];
  try {
    const mod = await loader();
    const bundle = mod.default || mod;
    if (code === 'en-US') {
      usEnglish = bundle;
      applyUsEnglish();
    } else {
      Object.entries(bundle).forEach(([ns, value]) => {
        i18n.addResourceBundle(code, ns, value as any, true, true);
      });
    }
    loadedLocales.add(code);
    // Re-render the current screen straight away in the newly loaded
    // language, instead of waiting for the next navigation.
    redrawText(code);
    void ensurePlainLoaded(code);
  } catch {
    // Fallback silently to English on load failure
  }
}

// Older versions saved the auto-detected language, locking people out of
// their browser language. Keep only choices the person made themselves.
try {
  if (typeof window !== 'undefined' && !localStorage.getItem('theralink_language_explicit')) {
    localStorage.removeItem('theralink_language');
  }
} catch { /* storage unavailable */ }

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .use(phoneOrder)
  .init({
    resources: { en: firstScreens },
    fallbackLng: 'en',
    postProcess: ['phoneOrder'],
    supportedLngs: supportedLanguageCodes,
    // Some of our locale codes carry a region (en-US, and more regional
    // variants to come). A browser language that exactly matches one of
    // those is honoured as-is; one that doesn't (e.g. en-AU, fr-CA) falls
    // back to its bare language code via nonExplicitSupportedLngs below —
    // so leave `load` at its default ('all') rather than force-stripping
    // every region, which would collapse en-US back down to en-GB's content.
    nonExplicitSupportedLngs: true,
    ns: namespaces,
    defaultNS: 'common',
    detection: {
      // Browser language by default; a saved choice only exists once the
      // person explicitly picks a language (saveLanguage writes it).
      order: ['localStorage', 'navigator'],
      caches: [],
      lookupLocalStorage: 'theralink_language',
      convertDetectedLanguage: toAppLanguageCode,
    },
    interpolation: {
      escapeValue: false,
    },
  });

// Load the detected language (if not English) right after init so the UI
// settles into the correct locale without blocking the initial bundle.
// The Theralink mark stays up until it arrives (see main.tsx), so nobody sees
// English turn into their own language.
export const firstLanguageReady: Promise<void> = i18n.language && i18n.language !== 'en'
  ? ensureLocaleLoaded(i18n.language)
  : Promise.resolve();

// Update document direction + lazy-load locale on language changes
i18n.on('languageChanged', (lng) => {
  const isRtl = isRtlLanguage(lng);
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  document.documentElement.lang = lng;
  ensureLocaleLoaded(lng);
});

// Set initial direction
const isRtl = isRtlLanguage(i18n.language);
document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
document.documentElement.lang = i18n.language;

export default i18n;
