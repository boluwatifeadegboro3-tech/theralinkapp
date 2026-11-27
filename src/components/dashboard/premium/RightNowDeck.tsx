import { useTranslation } from 'react-i18next';
import { ArrowRight, Compass, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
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
      <Link to="/moments/capture" className="group mt-4 flex min-h-16 items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Plus className="h-4 w-4" aria-hidden="true" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-foreground">Capture a moment</span>
          <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">A feeling, something that happened, a difficult moment, a thought, or something you're proud of.</span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
      </Link>
      <div className="mt-4"><MomentsGrid hideHeader compact /></div>
    </section>
  );
}
