import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, LifeBuoy, PenLine } from 'lucide-react';
import { useMomentFinder } from '@/hooks/useMomentFinder';
import { cn } from '@/lib/utils';

export const CUSTOM_MOMENT_ROUTE = '/moments/custom';
export const CUSTOM_MOMENT_MAX = 300;

/**
 * The way into "Make your own Moment": one button under the list of Moments,
 * and a tile on Home beside the photo Moments. Both open the writing page.
 */
export function MakeOwnMoment({ variant, className }: { variant: 'button' | 'tile'; className?: string }) {
  const { t } = useTranslation('moments');

  if (variant === 'tile') {
    return (
      <Link
        to={CUSTOM_MOMENT_ROUTE}
        className={cn(
          'tap group flex aspect-[4/5] min-w-0 flex-col justify-between rounded-2xl border-[1.5px] border-dashed border-primary/40 bg-sage-pale/60 p-4 text-left transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          className,
        )}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-forest-foreground" aria-hidden="true">
          <PenLine className="h-5 w-5" />
        </span>
        <span>
          <span className="block font-display text-[17px] leading-tight text-forest">{t('makeOwn.tileTitle', 'Make your own')}</span>
          <span className="mt-1 block text-[12.5px] leading-snug text-foreground/80">{t('makeOwn.tileBody', "Not listed? Write what's going on.")}</span>
        </span>
      </Link>
    );
  }

  return (
    <Link
      to={CUSTOM_MOMENT_ROUTE}
      className={cn(
        'tap flex items-center justify-between gap-4 rounded-[22px] bg-forest py-[18px] pe-[18px] ps-5 text-forest-foreground transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      <span className="min-w-0">
        <span className="block font-display text-[20px] leading-tight">{t('makeOwn.notListed', 'Not listed?')}</span>
        <span className="mt-1 block text-[15px] leading-snug text-forest-foreground/90">{t('makeOwn.metaTitle', 'Make your own Moment')}</span>
      </span>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-foreground/15" aria-hidden="true">
        <ArrowRight className="h-[18px] w-[18px] rtl:-scale-x-100" />
      </span>
    </Link>
  );
}

/**
 * While someone types, shows Moments that already fit, so nobody builds a new
 * one for something Theralink already has. Words that may mean danger show
 * human help instead.
 */
export function MomentMatches({ about }: { about: string }) {
  const { t } = useTranslation('moments');
  const { matches, crisis } = useMomentFinder(about);
  if (crisis) {
    return (
      <Link
        to="/get-help"
        className="mt-3 flex min-h-12 items-center gap-2 rounded-2xl border border-destructive/30 bg-card px-4 text-[15px] font-semibold text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <LifeBuoy className="h-4 w-4 shrink-0" aria-hidden="true" />
        {t('makeOwn.finderHelp', 'If you might not be safe, get help now')}
      </Link>
    );
  }
  if (matches.length === 0) return null;
  return (
    <div className="mt-5" aria-live="polite">
      <p className="text-[14px] text-muted-foreground">{t('makeOwn.finderTitle', 'Already a Moment for this')}</p>
      <ul className="divide-y divide-foreground/10">
        {matches.map((m) => (
          <li key={m.key}>
            <Link
              to={`${m.to}?from=moment_finder`}
              className="flex min-h-12 items-center gap-3 text-[16px] font-medium text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-0 flex-1">{m.title}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
