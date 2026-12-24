import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { Check, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { languages } from '@/lib/languages';
import { useLanguageSync } from '@/hooks/useLanguageSync';
import { cn } from '@/lib/utils';

// Countries where each language is commonly used, so people can find
// their language by searching their country too.
const LANGUAGE_COUNTRIES: Record<string, string[]> = {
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

export function LanguageSettings() {
  const say = useSay();
  const { t, i18n } = useTranslation('settings');
  const { saveLanguage } = useLanguageSync();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return languages;
    return languages.filter((l) =>
      [l.name, l.nativeName, ...(LANGUAGE_COUNTRIES[l.code] ?? [])].some((v) => v.toLowerCase().includes(q)),
    );
  }, [query]);

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{t('language.description')}</p>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={say('Search your country or language')}
          aria-label={say('Search your country or language')}
          className="pl-9 rounded-full"
        />
      </div>
      <ul className="max-h-80 overflow-y-auto rounded-2xl border border-border divide-y divide-border" aria-label={say('Languages')}>
        {filtered.map((lang) => {
          const active = i18n.language === lang.code;
          const countries = LANGUAGE_COUNTRIES[lang.code] ?? [];
          return (
            <li key={lang.code}>
              <button
                type="button"
                onClick={() => saveLanguage(lang.code)}
                aria-pressed={active}
                className={cn(
                  'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active && 'bg-primary/10',
                )}
              >
                <span className="text-2xl leading-none" aria-hidden="true">{lang.flag}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">{lang.nativeName}</span>
                  <span className="block truncate text-xs text-muted-foreground">{countries.join(' · ')}</span>
                </span>
                {active && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
              </button>
            </li>
          );
        })}
        {filtered.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-muted-foreground">{say('No matching language or country.')}</li>
        )}
      </ul>
    </div>
  );
}
