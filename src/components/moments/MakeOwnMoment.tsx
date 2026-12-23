import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, LifeBuoy, PenLine } from 'lucide-react';
import { useMomentFinder } from '@/hooks/useMomentFinder';
import { cn } from '@/lib/utils';

export const CUSTOM_MOMENT_ROUTE = '/moments/custom';
export const CUSTOM_MOMENT_MAX = 300;

/**
 * "Not listed? Make your own Moment". The panel takes the words straight
 * away; the tile (on Home, beside the photo Moments) opens the same page.
 * The words travel in router state, never in the URL.
 */
export function MakeOwnMoment({ variant, className }: { variant: 'panel' | 'tile'; className?: string }) {
  const { t } = useTranslation('moments');
  const navigate = useNavigate();
  const [about, setAbout] = useState('');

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

  return <MakeOwnPanel about={about} setAbout={setAbout} className={className} onSubmit={(text) => navigate(CUSTOM_MOMENT_ROUTE, { state: { about: text } })} />;
}

/**
 * The panel also finds Moments that already fit while someone types, so
 * nobody builds a new one for something Theralink already has.
 */
function MakeOwnPanel({ about, setAbout, className, onSubmit }: { about: string; setAbout: (v: string) => void; className?: string; onSubmit: (text: string) => void }) {
  const { t } = useTranslation('moments');
  const { matches, crisis } = useMomentFinder(about);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = about.trim();
    if (!text) return;
    onSubmit(text);
  };

  return (
    <section aria-labelledby="make-own-heading" className={cn('rounded-[22px] bg-forest p-5 text-forest-foreground sm:p-6', className)}>
      <h2 id="make-own-heading" className="font-display text-[21px] leading-tight">{t('makeOwn.title', 'Not listed? Make your own Moment')}</h2>
      <p className="mt-1 text-[14px] leading-relaxed text-forest-foreground/85">
        {t('makeOwn.body', "Write what's going on in a sentence. Theralink builds short, practical steps for it, just like the others.")}
      </p>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="make-own-input" className="sr-only">{t('makeOwn.label', "What's going on?")}</label>
        <input
          id="make-own-input"
          value={about}
          maxLength={CUSTOM_MOMENT_MAX}
          onChange={(e) => setAbout(e.target.value)}
          placeholder={t('makeOwn.placeholder', 'e.g. My landlord wants me out by Friday')}
          className="h-12 w-full min-w-0 shrink-0 rounded-2xl border-0 bg-background px-4 text-[15px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-forest sm:w-auto sm:flex-1 sm:shrink"
        />
        <button
          type="submit"
          disabled={!about.trim()}
          className="h-12 shrink-0 rounded-full bg-background px-6 text-[15px] font-semibold text-forest transition-opacity disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-forest"
        >
          {t('makeOwn.submit', 'Make my steps')}
        </button>
      </form>
      {crisis ? (
        <Link
          to="/get-help"
          className="mt-3 flex min-h-12 items-center gap-2 rounded-2xl bg-background px-4 text-[15px] font-semibold text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-forest"
        >
          <LifeBuoy className="h-4 w-4" aria-hidden="true" />
          {t('makeOwn.finderHelp', 'If you might not be safe, get help now')}
        </Link>
      ) : matches.length > 0 && (
        <div className="mt-4" aria-live="polite">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-forest-foreground/75">{t('makeOwn.finderTitle', 'Already a Moment for this')}</p>
          <ul className="mt-2 flex flex-col gap-2">
            {matches.map((m) => (
              <li key={m.key}>
                <Link
                  to={`${m.to}?from=moment_finder`}
                  className="flex min-h-12 items-center gap-3 rounded-2xl bg-background/95 px-4 text-[15px] font-semibold text-forest hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-forest"
                >
                  <span className="min-w-0 flex-1">{m.title}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
