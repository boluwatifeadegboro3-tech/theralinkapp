import { fitsNow, orderForNow, dayPartLabel } from '@/lib/timeOfDayFit';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { useFocusActionPlan } from '@/hooks/useFocusActionPlan';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth';
import { flattenItemIds } from '@/lib/lifeExperiences';
import { useEffect, useState } from 'react';
import { readNextSteps, markNextStepStarted, NEXT_STEPS_EVENT, type StoredNextSteps } from '@/lib/checkInNextSteps';
import { startRightNowSequence, withRightNowMarker } from '@/lib/rightNowSequence';
import { isRestingToday, FOCUS_REST_EVENT } from '@/lib/focusRest';
import { useCompletionDates } from '@/hooks/useCompletionDates';
import { activeDaysThisWeek, isReturningAfterGap } from '@/lib/dailyRhythm';
import homeValley from '@/assets/home-valley.webp';
import { useSay } from '@/i18n/plain';

/**
 * Morning briefing hero: the forest photo with the person's first open
 * Today's Focus step and one Start button. Only real plan steps are shown;
 * with no plan yet it points to the steps list below rather than inventing one.
 */
export function FocusHeroCard({ onShowSteps }: { onShowSteps: () => void }) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { data, loading } = useFocusActionPlan();
  const { profile, user } = useAuth();
  // Right after a quick check-in, its first unstarted calming step leads the
  // card; today's planned steps themselves never change.
  const [afterCheckIn, setAfterCheckIn] = useState<StoredNextSteps | null>(() => (user ? readNextSteps(user.id) : null));
  useEffect(() => {
    if (!user) return;
    const sync = () => setAfterCheckIn(readNextSteps(user.id));
    sync();
    window.addEventListener(NEXT_STEPS_EVENT, sync);
    return () => window.removeEventListener(NEXT_STEPS_EVENT, sync);
  }, [user?.id]);
  const [resting, setResting] = useState(() => isRestingToday(user?.id));
  useEffect(() => {
    const sync = () => setResting(isRestingToday(user?.id));
    sync();
    window.addEventListener(FOCUS_REST_EVENT, sync);
    return () => window.removeEventListener(FOCUS_REST_EVENT, sync);
  }, [user?.id]);
  const reset = afterCheckIn?.steps.find((s) => !afterCheckIn.started.includes(s.id)) ?? null;
  const p = profile as unknown as { life_experiences?: unknown; custom_focus_areas?: string[] | null } | null;
  // Nothing chosen yet: Start takes the person straight to choosing focus areas.
  const hasFocusAreas = !!p && (flattenItemIds(p.life_experiences).length > 0 || (p.custom_focus_areas ?? []).filter(Boolean).length > 0);
  // Watch the clock: re-check every minute so a step whose time has passed
  // (an overnight step at breakfast, a lunch step at dinner) drops away.
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    const id = window.setInterval(() => setHour(new Date().getHours()), 60_000);
    const onVis = () => setHour(new Date().getHours());
    document.addEventListener('visibilitychange', onVis);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', onVis); };
  }, []);
  // The step for this part of the day leads; the card moves on as the clock does.
  const timely = orderForNow(fitsNow(data, hour), hour);
  // Prefer a step that fits the current time; otherwise offer the next one still
  // waiting so finishing a step always leads to another until the day is done.
  const next = timely.find((r) => r.status === 'pending') ?? orderForNow(data, hour).find((r) => r.status === 'pending');
  const { data: doneDates = [] } = useCompletionDates();
  const weekDays = activeDaysThisWeek(doneDates);
  const returning = isReturningAfterGap(doneDates);
  const doneCount = data.filter((r) => r.status === 'completed').length;
  // Every real step finished: a calm completion state instead of the empty prompt.
  const allDone = !reset && data.length > 0 && !data.some((r) => r.status === 'pending');

  const title = allDone
    ? t('premiumHome.allDoneTitle', { defaultValue: "You're all done for today" })
    : reset ? t(`quickCheckInCard.steps.${reset.id}.title`) : next?.title ?? t('premiumHome.focusEmptyTitle', { defaultValue: 'One small step today' });
  const body = allDone
    ? resting
      ? t('premiumHome.restingBody', { defaultValue: 'Resting is part of the work. Fresh steps will be ready for you tomorrow morning.' })
      : t('premiumHome.comeBackTomorrow', { defaultValue: 'Today is complete. Come back tomorrow for your next steps.' })
    : returning && !reset
    ? t('premiumHome.welcomeBack', { defaultValue: 'Welcome back. No streak to protect here, just one small step when you are ready.' })
    : reset
    ? t('premiumHome.resetBody', { defaultValue: 'Based on your check-in. Take a minute or two for yourself right now.' })
    : next
    ? next.body
    : t('premiumHome.focusEmptyBody', { defaultValue: 'Tell us what you are carrying and Theralink will suggest a few gentle steps.' });

  return (
    <section
      data-tour="focus-today"
      aria-label={t('premiumHome.focusEyebrow', { defaultValue: "Today's focus" })}
      className="relative isolate overflow-hidden rounded-3xl shadow-[0_20px_50px_-30px_hsl(var(--forest)/0.6)]"
    >
      <img src={homeValley} alt="" width={1200} height={480} loading="eager" fetchPriority="high" decoding="async"
        className="absolute inset-0 -z-10 h-full w-full object-cover bg-muted motion-safe:animate-[scale-in_1.2s_ease-out]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest/90 via-forest/60 to-forest/10" aria-hidden="true" />
      <div className="flex min-h-[220px] flex-col justify-center gap-3 p-6 md:min-h-[260px] md:p-9 text-forest-foreground">
        <p className="text-[12px] font-medium uppercase tracking-[0.16em] opacity-85">
          {t('premiumHome.focusEyebrow', { defaultValue: "Today's focus" })}
          {next && !allDone && !reset && <span className="ml-2 normal-case tracking-normal opacity-80">· {dayPartLabel(hour)}</span>}
          {data.length > 0 && <span className="ml-2 normal-case tracking-normal opacity-80">· {allDone ? `${t('premiumHome.allDoneTag', { defaultValue: 'All done' })} ` : ''}{doneCount}/{data.length}</span>}
        </p>
        {loading && !reset ? (
          <>
            <Skeleton className="h-9 w-2/3 bg-forest-foreground/20" />
            <Skeleton className="h-4 w-1/2 bg-forest-foreground/20" />
          </>
        ) : (
          <>
            <h2 className="max-w-xl font-display text-[28px] leading-tight md:text-[40px]">{title}</h2>
            <p className="max-w-md text-[15px] leading-relaxed opacity-90 line-clamp-2">{body}</p>
            {weekDays > 0 && (
              <p className="flex items-center gap-2 text-[13px] opacity-90" aria-label={say('{{weekDays}} of the last 7 days with a step done', { weekDays })}>
                <span className="flex gap-1" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <span key={i} className={`h-2 w-2 rounded-full ${i < weekDays ? 'bg-forest-foreground' : 'bg-forest-foreground/30'}`} />)}</span>
                {say('{{weekDays}} of the last 7 days', { weekDays })}
              </p>
            )}
          </>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              if (reset && user) { markNextStepStarted(user.id, reset.id); navigate(reset.route); return; }
              if (!hasFocusAreas) { navigate('/profile/focus-areas?from=dashboard'); return; }
              if (allDone) { onShowSteps(); return; }
              // Start runs every unfinished step in order; finishing one opens
              // the next, and the last one returns here.
              if (next?.route) {
                const queue = orderForNow(data, hour)
                  .filter((r) => r.status === 'pending' && r.route)
                  .map((r) => ({ id: r.id, route: r.route! }));
                startRightNowSequence(queue);
                navigate(withRightNowMarker(next.route, next.id));
              } else onShowSteps();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-forest-foreground px-6 text-[15px] font-medium text-forest transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-foreground/70 disabled:opacity-60"
          >
            {!hasFocusAreas ? t('premiumHome.chooseFocusAreas', { defaultValue: 'Choose your focus areas' }) : allDone ? t('premiumHome.seeCompleted', { defaultValue: 'See completed steps' }) : t('premiumHome.start', { defaultValue: 'Start' })} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          {!allDone && hasFocusAreas && <button type="button" onClick={onShowSteps}
            className="text-[14px] underline-offset-4 opacity-90 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-foreground/70 rounded">
            {t('premiumHome.allSteps', { defaultValue: 'See all steps' })}
          </button>}
        </div>
      </div>
    </section>
  );
}
