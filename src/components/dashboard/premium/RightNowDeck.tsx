import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { MomentsGrid } from '@/components/dashboard/MomentsGrid';

/**
 * Home shows the four Moments that fit this person best (ordered by their
 * focus areas and what they use); the rest, and Capture a moment, live on
 * /moments so Home stays short.
 */
export function RightNowDeck() {
  const { t } = useTranslation('dashboard');
  return (
    <section data-tour="right-now" aria-labelledby="right-now-heading" className="w-full">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="right-now-heading" className="font-display text-[22px] leading-tight text-foreground">
          {t('premiumHome.momentsTitle', 'For moments like this')}
        </h2>
        <Link to="/moments" className="shrink-0 rounded text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {t('premiumHome.seeAllMoments', 'See all')}
        </Link>
      </div>
      <p className="mt-1 text-[14px] text-muted-foreground">{t('premiumHome.momentsSub', 'Picked from what you told us is on your mind.')}</p>
      <div className="mt-3"><MomentsGrid hideHeader compact limit={4} /></div>
    </section>
  );
}
