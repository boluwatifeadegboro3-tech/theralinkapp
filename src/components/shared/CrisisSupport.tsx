import { AlertTriangle, ExternalLink, MessageSquare, Phone, Globe } from 'lucide-react';
import {
  CRISIS_COUNTRIES,
  CRISIS_DIRECTORY,
  findCrisisCountry,
} from '@/config/crisisResources';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
  const resolved = findCrisisCountry(country);
  const suggested = findCrisisCountry(suggestion);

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
        <Select value={country ?? ''} onValueChange={(v) => setCountry(v)}>
          <SelectTrigger id="crisis-country" className="w-full">
            <SelectValue placeholder="Select a country" />
          </SelectTrigger>
          <SelectContent>
            {CRISIS_COUNTRIES.map((c) => (
              <SelectItem key={c.code} value={c.code}>
                {c.name}
              </SelectItem>
            ))}
            <SelectItem value="OTHER">Another country</SelectItem>
          </SelectContent>
        </Select>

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
            We have not verified helpline details for that country yet.
          </p>
          <p className="text-xs text-muted-foreground">
            Contact your local emergency number if you may be in immediate danger, or use a
            directory of verified helplines.
          </p>
          <Button asChild size="sm" variant="outline">
            <a href={CRISIS_DIRECTORY.url} target="_blank" rel="noopener noreferrer">
              <Globe className="h-3.5 w-3.5 mr-1.5" aria-hidden />
              Open {CRISIS_DIRECTORY.name} (leaves Theralink)
            </a>
          </Button>
        </div>
      )}
    </section>
  );
}
