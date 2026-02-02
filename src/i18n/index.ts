import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { supportedLanguageCodes, isRtlLanguage } from '@/lib/languages';

// Import English translations (baseline)
import enCommon from './locales/en/common.json';
import enLanding from './locales/en/landing.json';
import enAuth from './locales/en/auth.json';
import enDashboard from './locales/en/dashboard.json';
import enSettings from './locales/en/settings.json';
import enTracks from './locales/en/tracks.json';
import enCircles from './locales/en/circles.json';
import enSkills from './locales/en/skills.json';
import enHelp from './locales/en/help.json';
import enTherapist from './locales/en/therapist.json';
import enAdmin from './locales/en/admin.json';
import enModerator from './locales/en/moderator.json';
import enEnterprise from './locales/en/enterprise.json';
import enSubscription from './locales/en/subscription.json';
import enAchievements from './locales/en/achievements.json';
import enAssessments from './locales/en/assessments.json';
import enSupport from './locales/en/support.json';

// Import Spanish translations
import esCommon from './locales/es/common.json';
import esLanding from './locales/es/landing.json';
import esAuth from './locales/es/auth.json';
import esDashboard from './locales/es/dashboard.json';
import esSettings from './locales/es/settings.json';
import esTracks from './locales/es/tracks.json';
import esCircles from './locales/es/circles.json';
import esSkills from './locales/es/skills.json';
import esHelp from './locales/es/help.json';
import esTherapist from './locales/es/therapist.json';
import esAdmin from './locales/es/admin.json';
import esModerator from './locales/es/moderator.json';
import esEnterprise from './locales/es/enterprise.json';
import esSubscription from './locales/es/subscription.json';
import esAchievements from './locales/es/achievements.json';
import esAssessments from './locales/es/assessments.json';
import esSupport from './locales/es/support.json';

// Import French translations
import frCommon from './locales/fr/common.json';
import frLanding from './locales/fr/landing.json';
import frAuth from './locales/fr/auth.json';
import frDashboard from './locales/fr/dashboard.json';
import frSettings from './locales/fr/settings.json';
import frTracks from './locales/fr/tracks.json';
import frCircles from './locales/fr/circles.json';
import frSkills from './locales/fr/skills.json';
import frHelp from './locales/fr/help.json';
import frTherapist from './locales/fr/therapist.json';
import frAdmin from './locales/fr/admin.json';
import frModerator from './locales/fr/moderator.json';
import frEnterprise from './locales/fr/enterprise.json';
import frSubscription from './locales/fr/subscription.json';
import frAchievements from './locales/fr/achievements.json';
import frAssessments from './locales/fr/assessments.json';
import frSupport from './locales/fr/support.json';

// Import Arabic translations
import arCommon from './locales/ar/common.json';
import arLanding from './locales/ar/landing.json';
import arAuth from './locales/ar/auth.json';
import arDashboard from './locales/ar/dashboard.json';
import arSettings from './locales/ar/settings.json';
import arTracks from './locales/ar/tracks.json';
import arCircles from './locales/ar/circles.json';
import arSkills from './locales/ar/skills.json';
import arHelp from './locales/ar/help.json';
import arTherapist from './locales/ar/therapist.json';
import arAdmin from './locales/ar/admin.json';
import arModerator from './locales/ar/moderator.json';
import arEnterprise from './locales/ar/enterprise.json';
import arSubscription from './locales/ar/subscription.json';
import arAchievements from './locales/ar/achievements.json';
import arAssessments from './locales/ar/assessments.json';
import arSupport from './locales/ar/support.json';

// Import Portuguese translations
import ptCommon from './locales/pt/common.json';
import ptAuth from './locales/pt/auth.json';
import ptDashboard from './locales/pt/dashboard.json';

// Import German translations
import deCommon from './locales/de/common.json';
import deAuth from './locales/de/auth.json';
import deDashboard from './locales/de/dashboard.json';

// Import Chinese translations
import zhCommon from './locales/zh/common.json';
import zhAuth from './locales/zh/auth.json';
import zhDashboard from './locales/zh/dashboard.json';

// Import Hindi translations
import hiCommon from './locales/hi/common.json';
import hiAuth from './locales/hi/auth.json';
import hiDashboard from './locales/hi/dashboard.json';

// Import Japanese translations
import jaCommon from './locales/ja/common.json';
import jaAuth from './locales/ja/auth.json';
import jaDashboard from './locales/ja/dashboard.json';

export const resources = {
  en: {
    common: enCommon,
    landing: enLanding,
    auth: enAuth,
    dashboard: enDashboard,
    settings: enSettings,
    tracks: enTracks,
    circles: enCircles,
    skills: enSkills,
    help: enHelp,
    therapist: enTherapist,
    admin: enAdmin,
    moderator: enModerator,
    enterprise: enEnterprise,
    subscription: enSubscription,
    achievements: enAchievements,
    assessments: enAssessments,
    support: enSupport,
  },
  es: {
    common: esCommon,
    landing: esLanding,
    auth: esAuth,
    dashboard: esDashboard,
    settings: esSettings,
    tracks: esTracks,
    circles: esCircles,
    skills: esSkills,
    help: esHelp,
    therapist: esTherapist,
    admin: esAdmin,
    moderator: esModerator,
    enterprise: esEnterprise,
    subscription: esSubscription,
    achievements: esAchievements,
    assessments: esAssessments,
    support: esSupport,
  },
  fr: {
    common: frCommon,
    landing: frLanding,
    auth: frAuth,
    dashboard: frDashboard,
    settings: frSettings,
    tracks: frTracks,
    circles: frCircles,
    skills: frSkills,
    help: frHelp,
    therapist: frTherapist,
    admin: frAdmin,
    moderator: frModerator,
    enterprise: frEnterprise,
    subscription: frSubscription,
    achievements: frAchievements,
    assessments: frAssessments,
    support: frSupport,
  },
  ar: {
    common: arCommon,
    landing: arLanding,
    auth: arAuth,
    dashboard: arDashboard,
    settings: arSettings,
    tracks: arTracks,
    circles: arCircles,
    skills: arSkills,
    help: arHelp,
    therapist: arTherapist,
    admin: arAdmin,
    moderator: arModerator,
    enterprise: arEnterprise,
    subscription: arSubscription,
    achievements: arAchievements,
    assessments: arAssessments,
    support: arSupport,
  },
  pt: { common: ptCommon, auth: ptAuth, dashboard: ptDashboard },
  de: { common: deCommon, auth: deAuth, dashboard: deDashboard },
  zh: { common: zhCommon, auth: zhAuth, dashboard: zhDashboard },
  hi: { common: hiCommon, auth: hiAuth, dashboard: hiDashboard },
  ja: { common: jaCommon, auth: jaAuth, dashboard: jaDashboard },
} as const;

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: supportedLanguageCodes,
    ns: ['common', 'landing', 'auth', 'dashboard', 'settings', 'tracks', 'circles', 'skills', 'help', 'therapist', 'admin', 'moderator', 'enterprise', 'subscription', 'achievements', 'assessments', 'support'],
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