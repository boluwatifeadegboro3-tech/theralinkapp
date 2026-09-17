import { useMemo, useState } from 'react';
import { AlertTriangle, ExternalLink, MessageSquare, Phone, Globe, Check, Search } from 'lucide-react';
import {
  CRISIS_DIRECTORY,
  findCrisisCountry,
} from '@/config/crisisResources';
import { ALL_COUNTRIES, countryName } from '@/config/countries';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { Button } from '@/components/ui/button';

const DISCLAIMER =
  'Theralink is not an emergency or crisis service and is not monitored continuously. If you may be in immediate danger, contact your local emergency services now.';

interface Props {
  /** Compact version for dialogs and inline placements. */
  compact?: boolean;
  className?: string;
}

/**
 * The single crisis-support surface used across the product.
 * Country selection is manual and always changeable; nothing is inferred silently.
 */
export function CrisisSupport({ compact = false, className = '' }: Props) {
  const { country, setCountry, suggestion, ready } = useCrisisCountry();
  const [search, setSearch] = useState('');
  const resolved = findCrisisCountry(country);
  const suggested = findCrisisCountry(suggestion);

  // A plain scrollable list inside the panel. A floating popover list was
  // unusable on touch here: it opened over the sheet and swallowed scrolling.
  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? ALL_COUNTRIES.filter(
          (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().startsWith(q),
        )
      : ALL_COUNTRIES;
    return list.slice(0, 300);
  }, [search]);

  return (
    <section
      aria-label="Crisis support"
      className={`rounded-xl border border-border bg-card p-4 space-y-4 ${className}`}
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="h-4 w-4 mt-0.5 text-destructive shrink-0" aria-hidden />
        <p className="text-sm text-muted-foreground leading-relaxed">{DISCLAIMER}</p>
      </div>

      <div className="space-y-2">
        <label htmlFor="crisis-country" className="text-sm font-medium text-foreground">
          Choose your country to see relevant support
        </label>
        <div className="rounded-lg border border-border bg-background">
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            <input
              id="crisis-country"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search countries"
              className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <ul
            className="max-h-56 overflow-y-auto overscroll-contain py-1"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {matches.length === 0 && (
              <li className="px-3 py-3 text-sm text-muted-foreground">No country found.</li>
            )}
            {matches.map((c) => {
              const active = country === c.code;
              return (
                <li key={c.code}>
                  <button
                    type="button"
                    onClick={() => setCountry(c.code)}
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
        </div>
        {country && (
          <p className="text-xs text-muted-foreground">Showing support for {countryName(country)}.</p>
        )}

        {ready && !country && suggested && (
          <p className="text-xs text-muted-foreground">
            Your browser suggests {suggested.name}.{' '}
            <button
              type="button"
              className="underline underline-offset-2 text-foreground"
              onClick={() => setCountry(suggested.code)}
            >
              Use {suggested.name}
            </button>
          </p>
        )}
      </div>


      {resolved && (
        <div className="space-y-3">
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <p className="text-sm font-medium text-destructive">If you may be in immediate danger</p>
            <a
              href={`tel:${resolved.emergencyNumber}`}
              className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-2"
            >
              <Phone className="h-4 w-4" aria-hidden />
              Call {resolved.emergencyNumber} — {resolved.emergencyLabel}
            </a>
          </div>

          {resolved.lines.map((line) => (
            <div key={line.name} className="rounded-lg border border-border p-3">
              <p className="text-sm font-medium text-foreground">{line.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{line.description}</p>
              <p className="text-xs text-muted-foreground">{line.hours}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {line.call && (
                  <Button asChild size="sm" variant="outline">
                    <a href={`tel:${line.call}`}>
                      <Phone className="h-3.5 w-3.5 mr-1.5" aria-hidden />
                      Call {line.call}
                    </a>
                  </Button>
                )}
                {line.text && (
                  <Button asChild size="sm" variant="outline">
                    <a href={`sms:${line.text}`}>
                      <MessageSquare className="h-3.5 w-3.5 mr-1.5" aria-hidden />
                      Text {line.text}
                    </a>
                  </Button>
                )}
                {line.chatUrl && (
                  <Button asChild size="sm" variant="outline">
                    <a href={line.chatUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-3.5 w-3.5 mr-1.5" aria-hidden />
                      Chat online (opens {new URL(line.chatUrl).hostname})
                    </a>
                  </Button>
                )}
              </div>
            </div>
          ))}

          {!compact && (
            <p className="text-[11px] text-muted-foreground">
              Source: {resolved.source} · Last verified {resolved.lastVerified} · Next review{' '}
              {resolved.nextReview}
            </p>
          )}
        </div>
      )}

      {country && !resolved && (
        <div className="rounded-lg border border-border p-3 space-y-2">
          <p className="text-sm text-foreground">
            Verified helplines for {countryName(country)} are listed in our partner directory.
          </p>
          <p className="text-xs text-muted-foreground">
            Contact your local emergency number if you may be in immediate danger, or open the
            directory below for helplines in {countryName(country)}.
          </p>
          <Button asChild size="sm" variant="outline">
            <a
              href={`${CRISIS_DIRECTORY.url}/${country.toLowerCase()}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Globe className="h-3.5 w-3.5 mr-1.5" aria-hidden />
              Open {CRISIS_DIRECTORY.name} (leaves Theralink)
            </a>
          </Button>
        </div>
      )}

    </section>
  );
}
