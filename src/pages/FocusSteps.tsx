import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { fullStepList } from '@/lib/focusStepOrder';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { Check } from 'lucide-react';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { BrandLoader } from '@/components/BrandLoader';
import { Button } from '@/components/ui/button';
import { momentImageForPath } from '@/lib/momentImages';
import { savedWorkImage } from '@/lib/savedWorkImage';
import HERO from '@/assets/moments/self-doubt.webp';
import EMPTY from '@/assets/moments/starting-again.webp';
import { useFocusActionPlan, type FocusRecommendation } from '@/hooks/useFocusActionPlan';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { focusAreaLabel, isKnownExperienceId } from '@/lib/lifeExperiences';
import { startRightNowSequence, withRightNowMarker } from '@/lib/rightNowSequence';

/**
 * The full list of today's steps, opened from "See all" on Today's Focus.
 * One numbered list in the same order as home (finished, next, the rest),
 * so step 2 here is step 2 there.
 */
export default function FocusSteps() {
  usePageMeta(PAGE_META.focusSteps);
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const navigate = useNavigate();
  const { data: rawData, loading, generating, failed, complete, reload } = useFocusActionPlan();
  const { steps: data, next } = useMemo(() => fullStepList(rawData), [rawData]);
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


  const doneCount = data.filter((r) => r.status === 'completed').length;
  const totalMinutes = data.reduce((sum, r) => sum + (r.duration_min ?? 0), 0);
  const hasGoal = data.some((r) => r.is_goal);
  const subtitle = data.length === 0
    ? t('focusStepsPage.subtitleEmpty', 'Short steps made for you each day.')
    : totalMinutes > 0
      ? t('focusStepsPage.subtitleCount', { count: data.length, minutes: totalMinutes, defaultValue: '{{count}} short steps, about {{minutes}} minutes in all.' })
      : t('focusStepsPage.subtitleCountOnly', { count: data.length, defaultValue: '{{count}} short steps for today.' });

  const openStep = (rec: FocusRecommendation) => {
    if (!rec.route) return;
    startRightNowSequence(pendingStepsForSequence);
    navigate(withRightNowMarker(rec.route, rec.id));
  };

  return (
    <div className="tl-step-enter min-h-screen bg-background pb-24">
      <main className="mx-auto w-full max-w-2xl px-4 pt-4">
        <div className="relative">
          <PhotoHeader
            image={HERO}
            title={t('focusStepsPage.title')}
            subtitle={subtitle}
            back={{ fallback: '/dashboard', label: t('focusStepsPage.back') }}
          />
          {data.length > 0 && (
            <div
              className="absolute right-4 top-3.5 flex h-14 w-14 items-center justify-center rounded-full"
              style={{ background: `conic-gradient(hsl(var(--background)) 0 ${(doneCount / data.length) * 100}%, hsl(var(--background) / 0.3) 0 100%)` }}
              role="img"
              aria-label={t('focusStepsPage.doneOf', { done: doneCount, total: data.length, defaultValue: '{{done}} of {{total}} done' })}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground/85 text-[13px] font-semibold text-background">{doneCount}/{data.length}</span>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 px-0.5">
          {focusLabels.length > 0 && <span className="text-[13px] text-muted-foreground">{t('focusStepsPage.for', 'For:')}</span>}
          {focusLabels.map((label) => (
            <span key={label} className="rounded-full border border-card-border bg-card px-3 py-1.5 text-[13px] text-foreground">{label}</span>
          ))}
          <button type="button" onClick={() => navigate('/profile/focus-areas')} className="text-[13px] font-semibold text-forest underline-offset-4 hover:underline">
            {focusLabels.length > 0 ? t('focusStepsPage.edit', 'Edit') : t('focusStepsPage.changeFocusAreas')}
          </button>
          {hasGoal && (
            <button type="button" onClick={() => navigate('/focus/goal')} className="ml-auto text-[13px] font-medium text-forest underline-offset-4 hover:underline">
              {t('focusStepsPage.seeGoalProgress')}
            </button>
          )}
        </div>

        {loading && data.length === 0 && <BrandLoader className="mx-auto mt-10" />}

        {!loading && data.length === 0 && (
          <div className="mt-6 overflow-hidden rounded-3xl border border-card-border bg-card text-center">
            <img src={EMPTY} alt="" width={800} height={400} className="h-36 w-full object-cover" />
            <div className="p-6">
              <p className="text-[15px] leading-6 text-foreground">{failed && !generating ? say("Today's steps could not be made.") : t('focusStepsPage.emptyPlain', 'Your steps for today are being made.')}</p>
              <Button onClick={() => reload()} className="mt-4 rounded-full px-6">{failed && !generating ? say('Try again') : t('focusStepsPage.refresh', 'Refresh')}</Button>
            </div>
          </div>
        )}

        {data.length > 0 && (
          <section aria-labelledby="steps-in-order">
            <h2 id="steps-in-order" className="mb-2 mt-6 px-1 text-[13px] font-semibold tracking-wide text-muted-foreground">{t('focusStepsPage.inOrder', 'In order')}</h2>
            <ol className="space-y-2.5">
              {data.map((rec, idx) => {
                const done = rec.status === 'completed';
                const isNext = rec === next;
                const small = !isNext;
                const img = (rec.route && momentImageForPath(rec.route)) || savedWorkImage({ id: rec.id, kind: 'tool' });
                const opens = !!rec.route && !rec.route.startsWith('/focus/action/');
                // Only the next step explains itself; the others stay one line until it is their turn.
                const line = done
                  ? t('focusStepsPage.donePrefix', 'Done')
                  : isNext
                    ? rec.reason || rec.body
                    : rec.duration_min ? t('focusStepsPage.minutes', { count: rec.duration_min, defaultValue: '{{count}} min' }) : null;
                return (
                  <li key={rec.id} className={`flex items-center gap-3 rounded-3xl border p-2.5 ${isNext ? 'border-forest/30 bg-sage-pale' : 'border-card-border bg-card'}`}>
                    <button
                      type="button"
                      onClick={() => (opens ? openStep(rec) : rec.route ? navigate(rec.route) : undefined)}
                      disabled={!rec.route}
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest disabled:cursor-default"
                    >
                      <span className={`relative shrink-0 ${small ? 'h-12 w-12' : 'h-[72px] w-[72px]'} overflow-hidden rounded-2xl bg-muted`}>
                        {img && <img src={img} alt="" width={144} height={144} className={`h-full w-full object-cover ${done ? 'opacity-60' : ''}`} />}
                      </span>
                      <span className="min-w-0">
                        {isNext && (
                          <span className={`mb-0.5 block truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-forest`}>
                            {[
                              rec.duration_min
                                ? t('focusStepsPage.nextWithMinutes', { count: rec.duration_min, defaultValue: 'Next · {{count}} min' })
                                : t('focusStepsPage.next', 'Next'),
                              rec.concern ? t('focusStepsPage.forArea', { area: rec.concern.trim().slice(0, 40), defaultValue: 'For {{area}}' }) : null,
                            ].filter(Boolean).join(' · ')}
                          </span>
                        )}
                        <span className={`block font-display text-[17px] leading-tight ${done ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{rec.title}</span>
                        {line && <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-muted-foreground">{line}</span>}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { if (!done) complete(rec.id); }}
                      aria-pressed={done}
                      aria-label={done ? t('focusStepsPage.completedLabel', { title: rec.title, defaultValue: '{{title}}: done' }) : t('focusStepsPage.markDone', { title: rec.title, defaultValue: 'Mark {{title}} done' })}
                      className={`mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${done ? 'bg-forest text-forest-foreground' : isNext ? 'border-[1.5px] border-forest text-forest hover:bg-forest/10' : 'border-[1.5px] border-muted-foreground/40 text-muted-foreground hover:border-forest'}`}
                    >
                      {done ? <Check className="h-4 w-4" aria-hidden="true" /> : <span aria-hidden="true">{idx + 1}</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </main>
    </div>
  );
}
