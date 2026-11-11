import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

interface FeatureExplainerProps {
  title: string;
  /** What this feature IS. One clear sentence. */
  what: string;
  /** What it DOES for the user. One or two sentences. */
  does: string;
  /** When it's best used. Optional short sentence. */
  when?: string;
  /** Optional short bullet list rendered under "What it does". */
  bullets?: string[];
  className?: string;
}

/**
 * A small (i) info button that opens a plain-English explanation
 * of what a Theralink surface is for. Structured so users can scan:
 * three labelled rows with a divider, tight typography, and an
 * optional inline bullet list.
 */
export function FeatureExplainer({
  title,
  what,
  does,
  when,
  bullets,
  className,
}: FeatureExplainerProps) {
  const { t } = useTranslation('layout');
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t('featureExplainer.whatIsX', { title })}
          className={`w-6 h-6 text-muted-foreground hover:text-primary hover:bg-primary/10 ${className ?? ''}`}
        >
          <Info className="h-3.5 w-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        avoidCollisions
        collisionPadding={12}
        className="p-0 text-sm overflow-y-auto w-[min(20rem,calc(100vw-2rem))] max-h-[70vh]"
      >
        <div className="px-4 pt-3.5 pb-3 border-b border-border/60">
          <p className="font-semibold text-foreground text-[15px] leading-tight">{title}</p>
        </div>
        <div className="divide-y divide-border/60">
          <Row label={t('featureExplainer.whatItIs')} body={what} />
          <Row label={t('featureExplainer.whatItDoes')} body={does} bullets={bullets} />
          {when && <Row label={t('featureExplainer.whenToUseIt')} body={when} />}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Row({
  label,
  body,
  bullets,
}: {
  label: string;
  body: string;
  bullets?: string[];
}) {
  return (
    <div className="px-4 py-3">
      <p className="text-[10.5px] font-semibold tracking-[0.1em] uppercase text-primary mb-1.5">
        {label}
      </p>
      <p className="text-[13px] leading-[1.55] text-foreground/85">{body}</p>
      {bullets && bullets.length > 0 && (
        <ul className="mt-2 space-y-1">
          {bullets.map((b) => (
            <li
              key={b}
              className="text-[12.5px] leading-snug text-foreground/75 pl-3 relative before:content-[''] before:absolute before:left-0 before:top-[0.55em] before:w-1 before:h-1 before:rounded-full before:bg-primary/70"
            >
              {b}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
