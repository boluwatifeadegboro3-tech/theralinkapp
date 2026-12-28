import { languages, type Language } from '@/lib/languages';

// Countries where each language is commonly used, so people can find
// their language by searching their country too.
export const LANGUAGE_COUNTRIES: Record<string, string[]> = {
  en: ['United Kingdom', 'Ireland', 'Nigeria', 'Ghana', 'Kenya', 'South Africa', 'Australia', 'New Zealand', 'India'],
  'en-US': ['United States', 'Canada', 'Philippines'],
  es: ['Spain', 'Mexico', 'Argentina', 'Colombia', 'Chile', 'Peru'],
  fr: ['France', 'Belgium', 'Switzerland', 'Canada', 'Senegal', "Côte d'Ivoire", 'Cameroon'],
  pt: ['Brazil'],
  'pt-PT': ['Portugal', 'Angola', 'Mozambique'],
  de: ['Germany', 'Austria', 'Switzerland'],
  ar: ['Saudi Arabia', 'Egypt', 'UAE', 'Morocco', 'Jordan'],
  zh: ['China', 'Singapore'],
  hi: ['India'],
  ja: ['Japan'],
  ko: ['South Korea'],
  ru: ['Russia', 'Kazakhstan'],
  tr: ['Turkey'],
  it: ['Italy'],
  nl: ['Netherlands', 'Belgium'],
  id: ['Indonesia'],
  vi: ['Vietnam'],
  th: ['Thailand'],
  pl: ['Poland'],
  uk: ['Ukraine'],
  bn: ['Bangladesh', 'India'],
  fa: ['Iran', 'Afghanistan', 'Tajikistan'],
  te: ['India'],
};

/** Accents are optional when searching: "Turkce" finds Türkçe. */
const plain = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Languages matching a search by their own name, their English name or a country. Everything when empty. */
export function searchLanguages(query: string): Language[] {
  const q = plain(query.trim());
  if (!q) return languages;
  return languages.filter((l) =>
    [l.name, l.nativeName, ...(LANGUAGE_COUNTRIES[l.code] ?? [])].some((v) => plain(v).includes(q)),
  );
}

/** Alphabetical by the name each language calls itself, other alphabets after the Latin one. */
export function inAlphabeticalOrder(list: Language[]): Language[] {
  const latin = (l: Language) => /^\p{Script=Latin}/u.test(l.nativeName);
  return [...list].sort((a, b) => Number(latin(b)) - Number(latin(a)) || a.nativeName.localeCompare(b.nativeName, 'en'));
}
