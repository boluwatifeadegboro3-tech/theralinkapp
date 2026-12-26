import { useMemo, useState } from 'react';
import { AlertTriangle, ExternalLink, MessageSquare, Phone, Globe, Check, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  CRISIS_DIRECTORY,
  findCrisisCountry,
} from '@/config/crisisResources';
import { allCountries, countryName } from '@/config/countries';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { Button } from '@/components/ui/button';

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
}

/**
 * The single crisis-support surface used across the product.
 * Country selection is manual and always changeable; nothing is inferred silently.
 */
export function CrisisSupport({ compact = false, className = '', country: controlledCountry, onCountryChange, hideDisclaimer = false, shownEmergencyNumber }: Props) {
  const { t, i18n } = useTranslation('support');
  const internalCrisisCountry = useCrisisCountry();
  const country = controlledCountry !== undefined ? controlledCountry : internalCrisisCountry.country;
  const setCountry = onCountryChange ?? internalCrisisCountry.setCountry;
  const { suggestion, ready } = internalCrisisCountry;
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const resolved = findCrisisCountry(country);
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

  return (
    <section
      aria-label={t('crisisSupport.ariaLabel')}
      className={`rounded-xl border border-border bg-card p-4 space-y-4 ${className}`}
    >
      {!hideDisclaimer && (
        <div className="flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 mt-0.5 text-destructive shrink-0" aria-hidden />
          <p className="text-sm text-muted-foreground leading-relaxed">{t('crisisSupport.disclaimer')}</p>
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="crisis-country" className="text-sm font-medium text-foreground">
          {t('crisisSupport.chooseCountry')}
        </label>
        <div className="rounded-lg border border-border bg-background">
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            <input
              id="crisis-country"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setIsOpen(true)}
              onBlur={() => setTimeout(() => setIsOpen(false), 150)}
              placeholder={t('crisisSupport.searchCountries')}
              className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          {isOpen && (
            <ul
              className="max-h-56 overflow-y-auto overscroll-contain py-1"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {matches.length === 0 && (
                <li className="px-3 py-3 text-sm text-muted-foreground">{t('crisisSupport.noCountryFound')}</li>
              )}
              {matches.map((c) => {
                const active = country === c.code;
                return (
                  <li key={c.code}>
                    <button
                      type="button"
                      onClick={() => {
                        setCountry(c.code);
                        setIsOpen(false);
                      }}
                      className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm ${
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
        {country && (
          <p className="text-xs text-muted-foreground">{t('crisisSupport.showingSupportFor', { country: countryName(country) })}</p>
        )}

        {ready && !country && suggested && (
          <p className="text-xs text-muted-foreground">
            {t('crisisSupport.browserSuggests', { country: suggested.name })}{' '}
            <button
              type="button"
              className="underline underline-offset-2 text-foreground"
              onClick={() => setCountry(suggested.code)}
            >
              {t('crisisSupport.useCountry', { country: suggested.name })}
            </button>
          </p>
        )}
      </div>


      {resolved && (
        <div className="space-y-3">
          {resolved.emergencyNumber !== shownEmergencyNumber && <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <p className="text-sm font-medium text-destructive">{t('crisisSupport.immediateDangerTitle')}</p>
            <a
              href={`tel:${resolved.emergencyNumber}`}
              className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-2"
            >
              <Phone className="h-4 w-4" aria-hidden />
              {t('crisisSupport.callNumber', { number: resolved.emergencyNumber, label: t('crisisSupport.emergencyLabel', resolved.emergencyLabel) })}
            </a>
          </div>}

          {resolved.lines.map((line) => (
            <div key={line.name} className="rounded-lg border border-border p-3">
              <p className="text-sm font-medium text-foreground">{line.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t(`crisisSupport.lines.${line.id}.description`, line.description)}</p>
              <p className="text-xs text-muted-foreground">{t('crisisSupport.hours24_7', line.hours)}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {line.call && (
                  <Button asChild size="sm" variant="outline">
                    <a href={`tel:${line.call}`}>
                      <Phone className="h-3.5 w-3.5 mr-1.5" aria-hidden />
                      {t('crisisSupport.callLine', { number: line.call })}
                    </a>
                  </Button>
                )}
                {line.text && (
                  <Button asChild size="sm" variant="outline">
                    <a href={`sms:${line.text}`}>
                      <MessageSquare className="h-3.5 w-3.5 mr-1.5" aria-hidden />
                      {t('crisisSupport.textLine', { number: line.text })}
                    </a>
                  </Button>
                )}
                {line.chatUrl && (
                  <Button asChild size="sm" variant="outline">
                    <a href={line.chatUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-3.5 w-3.5 mr-1.5" aria-hidden />
                      {t('crisisSupport.chatOnline', { hostname: new URL(line.chatUrl).hostname })}
                    </a>
                  </Button>
                )}
              </div>
            </div>
          ))}

          {!compact && (
            <p className="text-[11px] text-muted-foreground">
              {t('crisisSupport.sourceLine', {
                source: resolved.source,
                lastVerified: resolved.lastVerified,
                nextReview: resolved.nextReview,
              })}
            </p>
          )}
        </div>
      )}

      {country && !resolved && (
        <div className="rounded-lg border border-border p-3 space-y-2">
          <p className="text-sm text-foreground">
            {t('crisisSupport.verifiedElsewhere', { country: countryName(country) })}
          </p>
          <p className="text-xs text-muted-foreground">
            {t('crisisSupport.contactLocalEmergency', { country: countryName(country) })}
          </p>
          <Button asChild size="sm" variant="outline" className="h-auto min-h-11 max-w-full whitespace-normal py-2 text-left">
            <a
              href={`${CRISIS_DIRECTORY.url}/${country.toLowerCase()}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Globe className="h-3.5 w-3.5 mr-1.5" aria-hidden />
              {t('crisisSupport.openDirectory', { name: CRISIS_DIRECTORY.name })}
            </a>
          </Button>
        </div>
      )}

    </section>
  );
}
