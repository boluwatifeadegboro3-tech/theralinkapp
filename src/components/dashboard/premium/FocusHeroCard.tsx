import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { useFocusActionPlan } from '@/hooks/useFocusActionPlan';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth';
import { flattenItemIds } from '@/lib/lifeExperiences';
import { useEffect, useState } from 'react';
import { readNextSteps, markNextStepStarted, NEXT_STEPS_EVENT, type StoredNextSteps } from '@/lib/checkInNextSteps';
import homeValley from '@/assets/home-valley.webp';

/**
 * Morning briefing hero: the forest photo with the person's first open
 * Today's Focus step and one Start button. Only real plan steps are shown;
 * with no plan yet it points to the steps list below rather than inventing one.
 */
export function FocusHeroCard({ onShowSteps }: { onShowSteps: () => void }) {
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
  const reset = afterCheckIn?.steps.find((s) => !afterCheckIn.started.includes(s.id)) ?? null;
  const p = profile as unknown as { life_experiences?: unknown; custom_focus_areas?: string[] | null } | null;
  // Nothing chosen yet: Start takes the person straight to choosing focus areas.
  const hasFocusAreas = !!p && (flattenItemIds(p.life_experiences).length > 0 || (p.custom_focus_areas ?? []).filter(Boolean).length > 0);
  const next = data.find((r) => r.status === 'pending');
  const doneCount = data.filter((r) => r.status === 'completed').length;

  const title = reset ? t(`quickCheckInCard.steps.${reset.id}.title`) : next?.title ?? t('premiumHome.focusEmptyTitle', { defaultValue: 'One small step today' });
  const body = reset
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
          {data.length > 0 && <span className="ml-2 normal-case tracking-normal opacity-80">· {doneCount}/{data.length}</span>}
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
          </>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              if (reset && user) { markNextStepStarted(user.id, reset.id); navigate(reset.route); return; }
              if (!hasFocusAreas && !next) { navigate('/focus-areas?from=dashboard'); return; }
              // Steps run one at a time, in order: Start always opens the next unfinished one.
              if (next?.route) navigate(next.route); else onShowSteps();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-forest-foreground px-6 text-[15px] font-medium text-forest transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-foreground/70 disabled:opacity-60"
          >
            {t('premiumHome.start', { defaultValue: 'Start' })} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={onShowSteps}
            className="text-[14px] underline-offset-4 opacity-90 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-foreground/70 rounded">
            {t('premiumHome.allSteps', { defaultValue: 'See all steps' })}
          </button>
        </div>
      </div>
    </section>
  );
}
