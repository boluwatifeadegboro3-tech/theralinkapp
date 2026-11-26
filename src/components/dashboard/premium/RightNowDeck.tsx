import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Compass, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { momentImageForPath } from '@/lib/momentImages';
import { MomentsGrid } from '@/components/dashboard/MomentsGrid';

const DECK = [
  { id: 'anxious', labelKey: 'tileAnxious', to: '/moments/anxious' },
  { id: 'cant-sleep', labelKey: 'tileCantSleep', to: '/moments/cant-sleep' },
  { id: 'overwhelmed', labelKey: 'tileOverwhelmed', to: '/moments/overwhelmed' },
  { id: 'low', labelKey: 'tileLow', to: '/moments/low' },
];

/** Right Now deck: four photo tiles for the most common moments, with the
 * full Moments list one tap away so no Moment is removed. */
export function RightNowDeck() {
  const { t } = useTranslation('dashboard');
  const { t: tm } = useTranslation('moments');
  const [all, setAll] = useState(false);
  return (
    <section data-tour="right-now" className="w-full border-t border-border py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[17px] font-semibold text-foreground">
            <Compass className="h-5 w-5 text-forest" aria-hidden="true" /> {t('dashboardPage.rightNow')}
          </h2>
          <p className="mt-1 text-[14px] text-muted-foreground">{t('premiumHome.rightNowSub', { defaultValue: "Common moments. You're not alone." })}</p>
        </div>
        <Button variant="ghost" type="button" aria-expanded={all} onClick={() => setAll((v) => !v)}
          className="shrink-0 text-primary">
          {all ? t('premiumHome.showLess', { defaultValue: 'Show less' }) : t('premiumHome.allMoments', { defaultValue: 'All moments' })}
        </Button>
      </div>
      {all ? (
        <div className="mt-4"><MomentsGrid hideHeader /></div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {DECK.map((m) => {
            const img = momentImageForPath(m.to);
            return (
              <Link key={m.id} to={`${m.to}?from=moment_${m.id}`}
                className="group flex min-h-20 items-center gap-4 overflow-hidden rounded-lg border border-border bg-card p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                {img && <img src={img} alt="" loading="lazy" decoding="async" className="h-16 w-16 shrink-0 rounded-md object-cover" />}
                <span className="min-w-0 flex-1 break-words text-sm font-medium leading-relaxed text-foreground">{tm(`grid.${m.labelKey}`)}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
