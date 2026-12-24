import { useSay } from '@/i18n/plain';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Moon, ArrowRight } from 'lucide-react';
import { isEveningHour } from '@/lib/checkInNextSteps';
import { eveningOptions, isEveningDone, type TodayCheckInSignal } from '@/lib/eveningWindDown';
import { useEveningFocusAreas } from '@/hooks/useEveningFocusAreas';
import { normaliseLifeExperiences } from '@/lib/lifeExperiences';
import { Button } from '@/components/ui/button';

interface Props {
  now?: Date;
  userId?: string | null;
  nickname?: string | null;
  todayCheckIn?: TodayCheckInSignal | null;
}

/** Shown from 8pm to 4am: three calm options, the first matched to today's check-in. */
export function EveningWindDownCard({ now = new Date(), userId, nickname, todayCheckIn }: Props) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { data: focuses } = useEveningFocusAreas();
  const focusGroups = normaliseLifeExperiences(focuses?.life_experiences);
  const [done] = useState(() => (userId ? isEveningDone(userId, now) : false));
  if (!isEveningHour(now.getHours())) return null;

  if (done) {
    return (
      <section aria-labelledby="evening-wind-down" className="rounded-3xl border border-card-border/70 bg-card p-6">
        <div className="flex items-center gap-2 text-forest">
          <Moon className="h-4 w-4" aria-hidden="true" />
          <p className="eyebrow">{t('evening.eyebrow', 'Evening wind-down')}</p>
        </div>
        <h2 id="evening-wind-down" className="mt-1 font-display text-[22px] leading-tight text-foreground">
          {nickname
            ? t('evening.doneTitleName', { name: nickname, defaultValue: "You've done enough for today. Goodnight, {{name}}." })
            : t('evening.doneTitle', "You've done enough for today. Goodnight.")}
        </h2>
        <p className="mt-2 text-label text-muted-foreground">
          {t('evening.doneBody', 'You can put your phone down now. Tomorrow starts fresh.')}
        </p>
      </section>
    );
  }

  const options = eveningOptions(todayCheckIn);
  return (
    <section aria-labelledby="evening-wind-down" className="rounded-3xl border border-card-border/70 bg-card p-6">
      <div className="flex items-center gap-2 text-forest">
        <Moon className="h-4 w-4" aria-hidden="true" />
        <p className="eyebrow">{t('evening.eyebrow', 'Evening wind-down')}</p>
      </div>
      <h2 id="evening-wind-down" className="mt-1 font-display text-[22px] leading-tight text-foreground">
        {t('evening.title', 'Close the day gently')}
      </h2>
      <p className="mt-1 text-caption text-muted-foreground">
        {focusGroups.length ? t('evening.focusClosure', 'A quiet ending around the areas you chose, without more work on them tonight.') : t('evening.oneIsEnough', 'Pick just one. That is enough for tonight.')}
      </p>
      <ul className="mt-4 space-y-2">
        {options.map((o) => (
          <li key={o.id}>
            <Button variant="outline" type="button" onClick={() => navigate(o.route)}
              className="group flex h-auto w-full items-center gap-3 whitespace-normal rounded-2xl border-card-border/70 px-4 py-3 text-left hover:bg-muted/60">
              <span className="min-w-0 flex-1">
                <span className="block text-label font-medium text-foreground">{t(`evening.${o.id}.title`, say(o.title))}</span>
                <span className="block text-caption text-muted-foreground">
                  {t(`evening.${o.id}.body`, say(o.body))} · {t('quickCheckInCard.minutes', { count: o.minutes, defaultValue: '{{count}} min' })}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
