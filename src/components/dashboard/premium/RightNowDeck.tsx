import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Compass } from 'lucide-react';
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
    <section data-tour="right-now" className="h-full rounded-3xl border border-border/70 bg-card p-5 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[17px] font-semibold text-foreground">
            <Compass className="h-5 w-5 text-forest" aria-hidden="true" /> {t('dashboardPage.rightNow')}
          </h2>
          <p className="mt-1 text-[14px] text-muted-foreground">{t('premiumHome.rightNowSub', { defaultValue: "Common moments. You're not alone." })}</p>
        </div>
        <button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)}
          className="shrink-0 rounded-full px-3 py-1.5 text-[13px] font-medium text-forest hover:bg-forest/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest">
          {all ? t('premiumHome.showLess', { defaultValue: 'Show less' }) : t('premiumHome.allMoments', { defaultValue: 'All moments' })}
        </button>
      </div>
      {all ? (
        <div className="mt-4"><MomentsGrid hideHeader exclude={['spiralling']} showCrisisTile /></div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {DECK.map((m) => {
            const img = momentImageForPath(m.to);
            return (
              <Link key={m.id} to={`${m.to}?from=moment_${m.id}`}
                className="group relative isolate flex h-24 items-end overflow-hidden rounded-2xl bg-forest p-3 md:h-28 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2">
                {img && <img src={img} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                <span className="absolute inset-0 -z-10 bg-gradient-to-t from-forest/85 via-forest/30 to-transparent" aria-hidden="true" />
                <span className="text-[14px] font-medium leading-tight text-forest-foreground">{tm(`grid.${m.labelKey}`)}</span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
