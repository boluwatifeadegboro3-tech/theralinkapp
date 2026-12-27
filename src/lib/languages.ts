export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  rtl: boolean;
}

export const languages: Language[] = [
  { code: 'en', name: 'English (UK)', nativeName: 'English (UK)', flag: '🇬🇧', rtl: false },
  { code: 'en-US', name: 'English (US)', nativeName: 'English (US)', flag: '🇺🇸', rtl: false },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', rtl: false },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', rtl: false },
  { code: 'pt', name: 'Portuguese (Brazil)', nativeName: 'Português (Brasil)', flag: '🇧🇷', rtl: false },
  { code: 'pt-PT', name: 'Portuguese (Portugal)', nativeName: 'Português (Portugal)', flag: '🇵🇹', rtl: false },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', rtl: false },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', rtl: true },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית', flag: '🇮🇱', rtl: true },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '中文（简体）', flag: '🇨🇳', rtl: false },
  { code: 'zh-TW', name: 'Chinese (Traditional)', nativeName: '繁體中文', flag: '🇹🇼', rtl: false },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', rtl: false },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', rtl: false },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', rtl: false },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', rtl: false },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', rtl: false },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', rtl: false },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', rtl: false },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', rtl: false },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳', rtl: false },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭', rtl: false },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', rtl: false },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦', rtl: false },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩', rtl: false },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰', rtl: true },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', flag: '🇹🇿', rtl: false },
  { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá', flag: '🇳🇬', rtl: false },
  { code: 'ig', name: 'Igbo', nativeName: 'Igbo', flag: '🇳🇬', rtl: false },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa', flag: '🇳🇬', rtl: false },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪', rtl: false },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk', flag: '🇳🇴', rtl: false },
  { code: 'da', name: 'Danish', nativeName: 'Dansk', flag: '🇩🇰', rtl: false },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi', flag: '🇫🇮', rtl: false },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷', rtl: false },
  { code: 'fa', name: 'Persian', nativeName: 'فارسی', flag: '🇮🇷', rtl: true },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', flag: '🇲🇾', rtl: false },
  { code: 'fil', name: 'Filipino', nativeName: 'Filipino', flag: '🇵🇭', rtl: false },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳', rtl: false },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', flag: '🇳🇵', rtl: false },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳', rtl: false },
];

export const getLanguageByCode = (code: string): Language | undefined => {
  return languages.find(lang => lang.code === code);
};

// Right to left whatever region the device adds: 'ar-EG' reads like 'ar'.
export const isRtlLanguage = (code: string): boolean =>
  getLanguageByCode(appLanguageOf(code))?.rtl ?? false;

export const supportedLanguageCodes = languages.map(lang => lang.code);

/**
 * Devices name some of our languages differently. Norwegian phones say 'nb' or
 * 'nn', Hong Kong, Macau and Taiwan read Traditional Chinese whichever way the
 * device writes it, and older Android phones say 'tl' for Filipino.
 */
export const toAppLanguageCode = (code: string): string => code
  .replace(/^tl(?=$|-)/i, 'fil')
  .replace(/^(nb|nn)(?=$|-)/i, 'no')
  .replace(/^zh-(hant(-.*)?|hk|mo)$/i, 'zh-TW');

/**
 * The language saved on an account, or null when nobody chose one. New accounts
 * are filled in with 'en' by the database, so 'en' says nothing about the person
 * and must never replace the language their own device asks for.
 */
export const chosenAccountLanguage = (saved: string | null | undefined): string | null =>
  saved && saved !== 'en' ? saved : null;

/**
 * The app language behind a device's code: 'fr-FR' and 'fr-CA' are both 'fr',
 * while 'pt-PT' and 'zh-TW' are languages of their own. Anything the app is
 * not available in is English, as it is on screen.
 */
export function appLanguageOf(code: string | null | undefined): string {
  if (!code) return 'en';
  const named = toAppLanguageCode(code);
  const known = (value: string) => languages.find((l) => l.code.toLowerCase() === value.toLowerCase())?.code;
  return known(named) ?? known(named.split('-')[0]) ?? 'en';
}

/**
 * Adds the language on screen to a sign-in link's return address. The email
 * that carries the link is written in it: a new account has nowhere saved yet
 * to look the language up (see auth-email-hook).
 */
export function withEmailLanguage(url: string, code: string | null | undefined): string {
  const language = appLanguageOf(code);
  if (language === 'en') return url;
  const address = new URL(url);
  address.searchParams.set('lang', language);
  return address.toString();
}
