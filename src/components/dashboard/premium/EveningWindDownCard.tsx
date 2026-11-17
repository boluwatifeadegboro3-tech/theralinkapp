import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Moon, ArrowRight } from 'lucide-react';
import { isEveningHour } from '@/lib/checkInNextSteps';

const OPTIONS = [
  { id: 'sleep', route: '/moments/cant-sleep', minutes: 3, title: 'Settle for sleep', body: 'Slow your breathing and let the day go' },
  { id: 'worry', route: '/journal/new?prompt=One%20thing%20I%20can%20put%20down%20for%20tonight%20is%E2%80%A6&returnTo=%2Fdashboard', minutes: 1, title: 'Put one worry down', body: 'Write a single sentence, then close it for tonight' },
  { id: 'body', route: '/moments/ground', minutes: 2, title: 'Ease your body', body: 'A short body check to release tension' },
] as const;

/** Shown from 8pm to 4am: a calm way to close the day, one tap each. */
export function EveningWindDownCard({ now = new Date() }: { now?: Date }) {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  if (!isEveningHour(now.getHours())) return null;
  return (
    <section aria-labelledby="evening-wind-down" className="rounded-3xl border border-card-border/70 bg-card p-6">
      <div className="flex items-center gap-2 text-forest">
        <Moon className="h-4 w-4" aria-hidden="true" />
        <p className="eyebrow">{t('evening.eyebrow', 'Evening wind-down')}</p>
      </div>
      <h2 id="evening-wind-down" className="mt-1 font-display text-[22px] leading-tight text-foreground">
        {t('evening.title', 'Close the day gently')}
      </h2>
      <ul className="mt-4 space-y-2">
        {OPTIONS.map((o) => (
          <li key={o.id}>
            <button type="button" onClick={() => navigate(o.route)}
              className="group flex w-full items-center gap-3 rounded-2xl border border-card-border/70 px-4 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="min-w-0 flex-1">
                <span className="block text-label font-medium text-foreground">{t(`evening.${o.id}.title`, o.title)}</span>
                <span className="block text-caption text-muted-foreground">
                  {t(`evening.${o.id}.body`, o.body)} · {t('quickCheckInCard.minutes', { count: o.minutes, defaultValue: '{{count}} min' })}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
