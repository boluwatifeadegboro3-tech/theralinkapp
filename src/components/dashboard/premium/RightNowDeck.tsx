import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { MomentsGrid } from '@/components/dashboard/MomentsGrid';
import { useSay } from '@/i18n/plain';

/**
 * Home's Moments: the few that fit this person best (ordered by what they
 * chose at sign-up and what they use): two on a phone, four on wider
 * screens. Every other Moment, and "Make your own", lives on /moments.
 */
export function RightNowDeck() {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  return (
    <section data-tour="right-now" aria-labelledby="right-now-heading" className="w-full">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 id="right-now-heading" className="font-display text-[23px] leading-tight text-foreground md:text-[26px]">{say('Having a hard moment?')}</h2>
        <Link to="/moments" aria-label={t('premiumHome.seeAllMoments', 'See all Moments')} className="inline-flex min-h-11 shrink-0 items-center rounded text-[14px] font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{say('All')}</Link>
      </div>
      <MomentsGrid hideHeader home limit={4} />
    </section>
  );
}
