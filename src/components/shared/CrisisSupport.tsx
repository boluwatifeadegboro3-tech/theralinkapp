import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Phone, Globe, Check, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  CRISIS_DIRECTORY,
  findCrisisCountry,
} from '@/config/crisisResources';
import { allCountries, countryName } from '@/config/countries';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { Button } from '@/components/ui/button';
import { HELP_LIST, HelpLineRow, type HelpLine } from '@/components/help/HelpLineRow';
import { format } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

interface Props {
  /** Compact version for dialogs and inline placements. */
  compact?: boolean;
  className?: string;
  /**
   * Controlled country code, for a parent page that needs the same
   * selection elsewhere on the page (e.g. GetHelp's resource lists below).
   * Omit to manage it internally (the default, used by every other caller).
   */
  country?: string | null;
  onCountryChange?: (code: string | null) => void;
  /** Leave out the "not an emergency service" line when the page already says it. */
  hideDisclaimer?: boolean;
  /** An emergency number the page already shows large; the same number is not shown twice. */
  shownEmergencyNumber?: string | null;
  /** More helplines for the chosen country, listed with the verified ones. */
  moreLines?: HelpLine[];
}

const NO_LINES: HelpLine[] = [];

/**
 * The single crisis-support surface used across the product.
 * Country selection is manual and always changeable; nothing is inferred silently.
 */
export function CrisisSupport({ compact = false, className = '', country: controlledCountry, onCountryChange, hideDisclaimer = false, shownEmergencyNumber, moreLines = NO_LINES }: Props) {
  const say = useSay();
  const { t, i18n } = useTranslation('support');
  const internalCrisisCountry = useCrisisCountry();
  const country = controlledCountry !== undefined ? controlledCountry : internalCrisisCountry.country;
  const setCountry = onCountryChange ?? internalCrisisCountry.setCountry;
  const { suggestion, ready } = internalCrisisCountry;
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [changing, setChanging] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const changeRef = useRef<HTMLButtonElement>(null);
  const cameBack = useRef(false);
  const resolved = findCrisisCountry(country);
  const choosing = !country || changing;
  const lines: HelpLine[] = [
    ...(resolved?.lines ?? []).map((line) => ({
      id: line.id,
      name: line.name,
      note: `${t(`crisisSupport.lines.${line.id}.description`, line.description)} ${t('crisisSupport.hours24_7', line.hours)}`,
      call: line.call, text: line.text, chatUrl: line.chatUrl,
    })),
    ...moreLines,
  ];

  // The button that was pressed disappears, so the keyboard follows to what took its place.
  useEffect(() => {
    if (changing) searchRef.current?.focus();
    else if (cameBack.current) { cameBack.current = false; changeRef.current?.focus(); }
  }, [changing]);

  // Any country can be suggested: ones without a verified list still open the directory for that country.
  const suggested = suggestion ? { code: suggestion, name: countryName(suggestion) } : null;

  // A plain scrollable list inside the panel. A floating popover list was
  // unusable on touch here: it opened over the sheet and swallowed scrolling.
  const countries = useMemo(() => allCountries(i18n.language), [i18n.language]);
  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? countries.filter(
          (c) => c.name.toLowerCase().includes(q) || c.english.toLowerCase().includes(q) || c.code.toLowerCase().startsWith(q),
        )
      : countries;
    return list.slice(0, 300);
  }, [search, countries]);

  const picker = (
    <div className="space-y-2">
      <label htmlFor="crisis-country" className="block text-[15px] font-medium text-foreground">
        {t('crisisSupport.chooseCountry')}
      </label>
      <div className="overflow-hidden rounded-2xl border border-border bg-card focus-within:border-forest focus-within:ring-1 focus-within:ring-forest">
        <div className="flex items-center gap-2 px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={searchRef}
            id="crisis-country"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => setIsOpen(true)}
            onBlur={() => setTimeout(() => setIsOpen(false), 150)}
            placeholder={t('crisisSupport.searchCountries')}
            className="h-12 w-full bg-transparent text-base !outline-none focus-visible:!shadow-none focus-visible:!ring-0 placeholder:text-muted-foreground"
          />
        </div>
        {(isOpen || changing) && (
          <ul
            className="max-h-56 overflow-y-auto overscroll-contain border-t border-border py-1"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {matches.length === 0 && (
              <li className="px-4 py-3 text-[15px] text-muted-foreground">{t('crisisSupport.noCountryFound')}</li>
            )}
            {matches.map((c) => {
              const active = country === c.code;
              return (
                <li key={c.code}>
                  <button
                    type="button"
                    onClick={() => {
                      setCountry(c.code);
                      setSearch('');
                      setIsOpen(false);
                      cameBack.current = changing;
                      setChanging(false);
                    }}
                    className={`flex min-h-11 w-full items-center gap-2 px-4 py-2.5 text-start text-[15px] ${
                      active ? 'text-foreground font-medium bg-muted' : 'text-foreground/90'
                    }`}
                  >
                    <Check className={`h-4 w-4 shrink-0 ${active ? 'opacity-100' : 'opacity-0'}`} aria-hidden />
                    {c.name}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {ready && !country && suggested && (
        <p className="text-[15px] text-muted-foreground">
          {t('crisisSupport.browserSuggests', { country: suggested.name })}{' '}
          <button
            type="button"
            className="min-h-11 font-semibold text-foreground underline underline-offset-4"
            onClick={() => setCountry(suggested.code)}
          >
            {t('crisisSupport.useCountry', { country: suggested.name })}
          </button>
        </p>
      )}
    </div>
  );

  return (
    <section aria-label={t('crisisSupport.ariaLabel')} className={`space-y-4 ${className}`}>
      {!hideDisclaimer && (
        <div className="flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 mt-1 text-destructive shrink-0" aria-hidden />
          <p className="text-[15px] text-muted-foreground leading-relaxed">{t('crisisSupport.disclaimer')}</p>
        </div>
      )}

      {choosing && picker}

      {resolved && resolved.emergencyNumber !== shownEmergencyNumber && (
        <div>
          <p className="mb-2 text-[15px] font-medium text-foreground">{t('crisisSupport.immediateDangerTitle')}</p>
          <a
            href={`tel:${resolved.emergencyNumber}`}
            className="flex min-h-14 items-center gap-3 rounded-2xl bg-rust px-5 py-3 text-[17px] font-semibold text-cream hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Phone className="h-5 w-5 shrink-0" aria-hidden />
            {t('crisisSupport.callNumber', { number: resolved.emergencyNumber, label: t('crisisSupport.emergencyLabel', resolved.emergencyLabel) })}
          </a>
        </div>
      )}

      {country && lines.length > 0 && (
        <ul className={HELP_LIST}>{lines.map((line) => <HelpLineRow key={line.id} line={line} />)}</ul>
      )}

      {country && !resolved && (
        <div className="space-y-2">
          <p className="text-[15px] leading-relaxed text-foreground">
            {t('crisisSupport.contactLocalEmergency', { country: countryName(country) })}
          </p>
          <Button asChild variant="outline" className="h-auto min-h-12 max-w-full whitespace-normal rounded-full bg-card px-5 py-2 text-start text-[15px]">
            <a href={`${CRISIS_DIRECTORY.url}/${country.toLowerCase()}`} target="_blank" rel="noopener noreferrer">
              <Globe className="h-4 w-4 shrink-0" aria-hidden />
              {t('crisisSupport.openDirectory', { name: CRISIS_DIRECTORY.name })}
            </a>
          </Button>
        </div>
      )}

      {!choosing && country && (
        <p className="flex flex-wrap items-center gap-x-2 px-1 text-[15px] text-muted-foreground">
          <span>{countryName(country)}</span>
          <span aria-hidden="true">·</span>
          <button
            ref={changeRef}
            type="button"
            onClick={() => setChanging(true)}
            className="min-h-11 rounded font-semibold text-forest underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground"
          >
            {say('Change country')}
          </button>
        </p>
      )}

      {resolved && !compact && (
        <p className="px-1 text-[13px] text-muted-foreground">
          {say('Numbers last checked: {{date}}', { date: format(new Date(`${resolved.lastVerified}T12:00:00`), 'MMMM yyyy') })}
          {' · '}
          <a href={resolved.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{new URL(resolved.source).hostname.replace(/^www\./, '')}</a>
        </p>
      )}
    </section>
  );
}
