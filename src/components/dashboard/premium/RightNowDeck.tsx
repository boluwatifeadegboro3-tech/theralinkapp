import { useTranslation } from 'react-i18next';
import { Compass } from 'lucide-react';
import { MomentsGrid } from '@/components/dashboard/MomentsGrid';

/** Right Now: every Moment shown open in one even grid, so nothing is hidden behind a toggle. */
export function RightNowDeck() {
  const { t } = useTranslation('dashboard');
  return (
    <section data-tour="right-now" className="w-full border-t border-border py-6">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-[17px] font-semibold text-foreground">
          <Compass className="h-5 w-5 text-forest" aria-hidden="true" /> {t('dashboardPage.rightNow')}
        </h2>
        <p className="mt-1 text-[14px] text-muted-foreground">{t('premiumHome.rightNowSub', { defaultValue: "Common moments. You're not alone." })}</p>
      </div>
      <div className="mt-4"><MomentsGrid hideHeader compact /></div>
    </section>
  );
}
