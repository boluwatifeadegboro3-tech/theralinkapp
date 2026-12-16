import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { MomentsGrid } from '@/components/dashboard/MomentsGrid';
import { MakeOwnMoment } from '@/components/moments/MakeOwnMoment';

/**
 * Home's Moments section: the three photo Moments that fit this person best
 * (ordered by what they chose at sign-up and what they use), then "Make your
 * own" for anything not listed. Every other Moment, real-life situations
 * included, lives on /moments.
 */
export function RightNowDeck() {
  const { t } = useTranslation('dashboard');
  return (
    <section data-tour="right-now" aria-labelledby="right-now-heading" className="w-full">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="right-now-heading" className="font-display text-[22px] leading-tight text-foreground md:text-[26px]">
          {t('premiumHome.momentsTitle', 'Moments')}
        </h2>
        <Link to="/moments" className="inline-flex min-h-11 shrink-0 items-center rounded text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {t('premiumHome.seeAllMoments', 'See all Moments')}
        </Link>
      </div>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
        {t('premiumHome.momentsBody', 'Short guided steps for a hard moment. Pick the closest.')}
      </p>
      <div className="mt-4">
        <MomentsGrid hideHeader compact rail limit={3} trailing={<MakeOwnMoment variant="tile" className="w-[150px] shrink-0 snap-start md:w-auto" />} />
      </div>
    </section>
  );
}
