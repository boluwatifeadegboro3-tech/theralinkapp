import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MOMENT_GROUPS } from '@/config/momentGroups';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay, withEmphasis } from '@/i18n/plain';
import { useAuth } from '@/lib/auth';
import { momentImageForPath } from '@/lib/momentImages';
import { PUBLIC_SHARE_META } from '@/lib/shareMeta';
import { cn } from '@/lib/utils';

/** Closing a Moment comes back here. */
const momentLink = (to: string) => `${to}?returnTo=${encodeURIComponent('/try')}`;
const FIRST_SIX = ['/moments/panicky', '/moments/overthinking', '/moments/cant-sleep', '/moments/low', '/moments/anger', '/moments/lonely'];
const OTHER_GROUPS = MOMENT_GROUPS
  .map((g) => ({ ...g, items: g.items.filter((item) => !FIRST_SIX.includes(item.to)) }))
  .filter((g) => g.items.length > 0);

/** "Try it now, no account": tap how you feel and go straight into that Moment. */
export default function TryItNow() {
  const say = useSay();
  const { t } = useTranslation(['moments', 'common']);
  const { user } = useAuth();
  const [showOthers, setShowOthers] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  usePageMeta(PUBLIC_SHARE_META['/try']);

  // People with an account have every Moment, and their own, on the Moments page.
  if (user) return <Navigate to="/moments" replace />;

  const labels = [t('labels.panicky'), say("Can't stop thinking"), t('labels.cant_sleep'), t('labels.low'), say('Angry'), t('labels.lonely')];

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <main id="main-content">
        <div className="mx-auto w-full max-w-md px-5 pb-12 pt-3 md:max-w-2xl">
        <SmartBackButton fallback="/" label="" size="icon" ariaLabel={t('common:actions.back')} className="-ml-2.5 h-11 w-11 rounded-full" iconClassName="h-5 w-5" />
        <h1 className="mt-5 font-display text-[32px] leading-[1.15] md:text-[40px] [&_em]:not-italic [&_em]:text-gold-ink">
          {withEmphasis(say('What is hard <em>right now?</em>'))}
        </h1>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {FIRST_SIX.map((to, i) => (
            <Link
              key={to}
              to={momentLink(to)}
              className="on-photo tap group relative flex h-[142px] min-w-0 flex-col justify-end overflow-hidden rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:h-[170px]"
            >
              <img src={momentImageForPath(to)} alt="" width={400} height={300} decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
              <span className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/20 to-transparent" aria-hidden="true" />
              <span className="relative hyphens-auto break-words p-3.5 font-display text-[18px] min-[360px]:text-[20px] leading-tight text-background">{labels[i]}</span>
            </Link>
          ))}
        </div>

        <button
          type="button"
          aria-expanded={showOthers}
          aria-controls="other-feelings"
          onClick={() => setShowOthers((v) => !v)}
          className="mx-auto mt-5 flex min-h-11 items-center gap-1.5 rounded-lg px-4 text-[16px] font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t('newMoments.somethingElse')}
          <ChevronDown className={cn('h-4 w-4 transition-transform motion-reduce:transition-none', showOthers && 'rotate-180')} aria-hidden="true" />
        </button>

        <div id="other-feelings" hidden={!showOthers} className="mt-3">
          <div className="divide-y divide-border/60 border-y border-border/60">
            {OTHER_GROUPS.map((g) => (
              <section key={g.id}>
                <h2 className="font-display text-[19px] leading-tight">
                  <button
                    type="button"
                    aria-expanded={openGroup === g.id}
                    aria-controls={`try-${g.id}`}
                    onClick={() => setOpenGroup(openGroup === g.id ? null : g.id)}
                    className="flex min-h-14 w-full items-center justify-between gap-3 rounded-lg py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {say(g.title)}
                    <ChevronDown className={cn('h-5 w-5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none', openGroup === g.id && 'rotate-180')} aria-hidden="true" />
                  </button>
                </h2>
                <ul id={`try-${g.id}`} hidden={openGroup !== g.id} className="pb-3">
                  {g.items.map((item) => (
                    <li key={item.id}>
                      <Link to={momentLink(item.to)} className="flex min-h-12 items-center justify-between gap-3 rounded-lg text-[16px] hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        {say(item.label)}
                        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <p className="mt-5 text-center text-[15px] text-muted-foreground">
          {t('common:contactPage.dangerLead')}{' '}
          <Link to="/get-help" className="inline-block py-2 font-semibold text-destructive underline-offset-4 hover:underline">{t('common:nav.getHelpNow')}</Link>
        </p>
        </div>
      </main>
    </div>
  );
}
