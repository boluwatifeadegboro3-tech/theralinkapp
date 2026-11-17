import { orderForNow } from '@/lib/timeOfDayFit';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check, Pencil, Target } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useFocusActionPlan, type FocusRecommendation } from '@/hooks/useFocusActionPlan';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { focusAreaLabel, isKnownExperienceId } from '@/lib/lifeExperiences';
import { startRightNowSequence, withRightNowMarker } from '@/lib/rightNowSequence';

/**
 * The full list of today's steps, grouped under the focus area each one
 * belongs to. Opened from "View more steps" on Today's Focus. What the
 * person actually selected or wrote is shown first, so the steps below
 * always read as "for this" rather than floating on their own.
 */
export default function FocusSteps() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { data: rawData, loading, complete } = useFocusActionPlan();
  const data = useMemo(() => orderForNow(rawData), [rawData]);
  const { ids, customEntries } = useFocusAreas();

  const focusLabels = useMemo(() => {
    const labels = ids.filter(isKnownExperienceId).map((id) => focusAreaLabel(t, id));
    for (const c of customEntries) if (c) labels.push(c);
    return Array.from(new Set(labels));
  }, [ids, customEntries, t]);

  // Every not-yet-done step with somewhere to go — opening one of these
  // starts a sequence so finishing it there returns to the next one
  // instead of asking "how are you feeling now?" after just the first.
  const pendingStepsForSequence = useMemo(
    () => data.filter((r) => r.status !== 'completed' && r.status !== 'skipped' && r.route).map((r) => ({ id: r.id, route: r.route! })),
    [data],
  );

  const groups = useMemo(() => {
    const map = new Map<string, FocusRecommendation[]>();
    for (const rec of data) {
      const key = rec.concern?.trim() || t('focusStepsPage.steadySteps');
      const list = map.get(key) ?? [];
      list.push(rec);
      map.set(key, list);
    }
    // The goal's own group leads the page — everything else is still here,
    // just not competing for the top spot with the one focus the person
    // actually chose and set a timeframe for.
    return Array.from(map.entries()).sort(
      ([, a], [, b]) => (b.some((r) => r.is_goal) ? 1 : 0) - (a.some((r) => r.is_goal) ? 1 : 0),
    );
  }, [data, t]);

  return (
    <div className="tl-step-enter min-h-screen bg-background pb-24">
      <div className="mx-auto w-full max-w-2xl px-4 pt-4">
        <SmartBackButton fallback="/dashboard" label={t('focusStepsPage.back')} className="-ml-2 mb-2" />
        <h1 className="font-serif text-2xl text-foreground">{t('focusStepsPage.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('focusStepsPage.subtitle')}
        </p>

        {focusLabels.length > 0 && (
          <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-3.5">
            <p className="text-overline font-semibold uppercase tracking-wider text-primary">{t('focusStepsPage.whatYouToldUs')}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {focusLabels.map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center rounded-full border border-primary/25 bg-background px-2.5 py-1 text-xs text-foreground"
                >
                  {label}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate('/profile/focus-areas')}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              <Pencil className="h-3 w-3" /> {t('focusStepsPage.changeFocusAreas')}
            </button>
          </div>
        )}

        {focusLabels.length === 0 && (
          <button
            type="button"
            onClick={() => navigate('/profile/focus-areas')}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            <Pencil className="h-3 w-3" /> {t('focusStepsPage.changeFocusAreas')}
          </button>
        )}

        {loading && data.length === 0 && (
          <p className="mt-8 text-sm text-muted-foreground">{t('focusStepsPage.loading')}</p>
        )}

        {!loading && data.length === 0 && (
          <p className="mt-8 text-sm text-muted-foreground">{t('focusStepsPage.noSteps')}</p>
        )}

        <div className="mt-6 space-y-7">
          {groups.map(([label, recs]) => {
            const isGoalGroup = recs.some((r) => r.is_goal);
            return (
            <section key={label}>
              {isGoalGroup ? (
                <button
                  type="button"
                  onClick={() => navigate('/focus/goal')}
                  className="flex items-center gap-1.5 text-overline font-semibold uppercase tracking-wider text-primary underline-offset-2 hover:underline"
                >
                  <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {t('focusStepsPage.yourFocus', { label })}
                </button>
              ) : (
                <h2 className="flex items-center gap-1.5 text-overline font-semibold uppercase tracking-wider text-primary">
                  {label}
                </h2>
              )}
              {isGoalGroup && (
                <button
                  type="button"
                  onClick={() => navigate('/focus/goal')}
                  className="mt-0.5 block text-overline text-muted-foreground underline-offset-2 hover:underline"
                >
                  {t('focusStepsPage.seeGoalProgress')}
                </button>
              )}
              <ul className="mt-2 space-y-2">
                {recs.map((rec) => {
                  const done = rec.status === 'completed';
                  return (
                    <li
                      key={rec.id}
                      className="rounded-xl border border-border bg-card px-3 py-3"
                    >
                      {(rec.concern || rec.duration_min) && (
                        <p className="mb-1 text-overline uppercase tracking-wider font-semibold text-primary">
                          {[rec.concern, rec.duration_min ? `${rec.duration_min} min` : null].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <p
                        className={`text-sm font-medium leading-snug text-foreground ${
                          done ? 'line-through opacity-60' : ''
                        }`}
                      >
                        {rec.title}
                      </p>
                      {rec.body && !done && (
                        <p className="mt-0.5 text-body-xs leading-snug text-foreground/75">{rec.body}</p>
                      )}
                      {rec.reason && !done && (
                        <p className="mt-1 text-caption italic leading-snug text-muted-foreground">
                          {rec.reason}
                        </p>
                      )}
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {!done && (
                          <>
                            <button
                              type="button"
                              onClick={() => complete(rec.id)}
                              className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                            >
                              <Check className="h-3 w-3" /> {t('focusStepsPage.done')}
                            </button>
                            {/* A real-life step with no matching feature falls back
                                to its own generic instruction workspace
                                (/focus/action/:id), which just repeats this same
                                text with a Done button - "Open" only makes sense
                                when there's an actual feature behind it. */}
                            {rec.route && !rec.route.startsWith('/focus/action/') && (
                              <button
                                type="button"
                                onClick={() => {
                                  startRightNowSequence(pendingStepsForSequence);
                                  navigate(withRightNowMarker(rec.route!, rec.id));
                                }}
                                className="inline-flex items-center gap-1 rounded-full border border-primary/35 px-3 py-1.5 text-xs font-medium text-primary"
                              >
                                {t('focusStepsPage.open')} <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                          </>
                        )}
                        {done && (
                          <span className="inline-flex items-center gap-1 text-xs text-primary">
                            <Check className="h-3 w-3" /> {t('focusStepsPage.completed')}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
