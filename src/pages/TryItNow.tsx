import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MOMENT_GROUPS } from '@/config/momentGroups';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay, withEmphasis } from '@/i18n/plain';
import { useAuth } from '@/lib/auth';
import { momentImageForPath } from '@/lib/momentImages';
import { PUBLIC_SHARE_META } from '@/lib/shareMeta';
import { cn } from '@/lib/utils';

/** Closing a Moment comes back here. */
const momentLink = (to: string, from = '/try') => `${to}?returnTo=${encodeURIComponent(from)}`;
const FIRST_SIX = ['/moments/panicky', '/moments/overthinking', '/moments/cant-sleep', '/moments/low', '/moments/anger', '/moments/lonely'];
const OTHER_GROUPS = MOMENT_GROUPS
  .map((g) => ({ ...g, items: g.items.filter((item) => !FIRST_SIX.includes(item.to)) }))
  .filter((g) => g.items.length > 0);

/** One feeling as a photo. */
function FeelingTile({ to, image, label }: { to: string; image: string; label: string }) {
  return (
    <Link
      to={to}
      className="on-photo tap group relative flex h-[142px] min-w-0 flex-col justify-end overflow-hidden rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:h-[170px]"
    >
      <img src={momentImageForPath(image)} alt="" width={400} height={300} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
      <span className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/20 to-transparent" aria-hidden="true" />
      <span className="relative hyphens-auto break-words p-3.5 font-display text-[18px] min-[360px]:text-[20px] leading-tight text-background">{label}</span>
    </Link>
  );
}
/** An odd last photo fills its row on a phone. */
const GRID = 'grid grid-cols-2 gap-3 md:grid-cols-3 [&>a:last-child:nth-child(odd)]:col-span-2 md:[&>a:last-child:nth-child(odd)]:col-span-1';
/** Groups whose first Moment shares its photo with one of the six above. */
const GROUP_IMAGE: Record<string, string> = { hurt: '/moments/after-argument' };

/**
 * "Try it now, no account": tap how you feel and go straight into that Moment.
 * "Something else" opens five wider feelings, each its own page of photos (`?feel=`).
 */
export default function TryItNow() {
  const say = useSay();
  const { t } = useTranslation(['moments', 'common']);
  const { user } = useAuth();
  const [showOthers, setShowOthers] = useState(false);
  const [params] = useSearchParams();
  const group = OTHER_GROUPS.find((g) => g.id === params.get('feel'));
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
          {group ? say(group.title) : withEmphasis(say('What is hard <em>right now?</em>'))}
        </h1>

        {group ? (
          <div className={cn(GRID, 'mt-6')}>
            {group.items.map((item) => <FeelingTile key={item.id} to={momentLink(item.to, `/try?feel=${group.id}`)} image={item.to} label={say(item.label)} />)}
          </div>
        ) : (<>
        <div className={cn(GRID, 'mt-6')}>
          {FIRST_SIX.map((to, i) => <FeelingTile key={to} to={momentLink(to)} image={to} label={labels[i]} />)}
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
          <div className={GRID}>
            {OTHER_GROUPS.map((g) => <FeelingTile key={g.id} to={`/try?feel=${g.id}`} image={GROUP_IMAGE[g.id] ?? g.items[0].to} label={say(g.title)} />)}
          </div>
        </div>
        </>)}

        <section aria-labelledby="try-account" className="mt-9 border-t border-border/60 pt-7 text-center">
          <h2 id="try-account" className="font-display text-[24px] leading-tight">{say('There is more waiting for you')}</h2>
          <p className="mx-auto mt-2 max-w-sm text-[16px] leading-relaxed text-muted-foreground">{say('A free account opens every exercise, a small step for each day, and Thera to talk to.')}</p>
          <Button asChild className="mt-5 h-auto min-h-[52px] w-full whitespace-normal rounded-full text-[16px] md:w-auto md:px-10">
            <Link to="/onboarding">{say('Create my free account')}</Link>
          </Button>
        </section>

        <p className="mt-5 text-center text-[15px] text-muted-foreground">
          {t('common:contactPage.dangerLead')}{' '}
          <Link to="/get-help" className="inline-block py-2 font-semibold text-destructive underline-offset-4 hover:underline">{t('common:nav.getHelpNow')}</Link>
        </p>
        </div>
      </main>
    </div>
  );
}
