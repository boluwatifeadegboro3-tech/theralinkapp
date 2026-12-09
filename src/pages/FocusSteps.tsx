import { orderForNow } from '@/lib/timeOfDayFit';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
 * The full list of today's steps, grouped under the focus area each one
 * belongs to. Opened from "View more steps" on Today's Focus. What the
 * person actually selected or wrote is shown first, so the steps below
 * always read as "for this" rather than floating on their own.
 */
export default function FocusSteps() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { data: rawData, loading, complete, reload } = useFocusActionPlan();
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
    const order: { key: string; label: string; match: (slot: string) => boolean }[] = [
      { key: 'now', label: t('focusStepsPage.when.now', 'Right now'), match: (x) => x === 'right_now' },
      { key: 'later', label: t('focusStepsPage.when.later', 'Later today'), match: (x) => x === 'later_today' },
      { key: 'afternoon', label: t('focusStepsPage.when.afternoon', 'This afternoon'), match: (x) => x === 'this_afternoon' },
      { key: 'tonight', label: t('focusStepsPage.when.tonight', 'Tonight'), match: (x) => x === 'tonight' },
      { key: 'more', label: t('focusStepsPage.when.more', 'More steps'), match: () => true },
    ];
    const out = order.map((o) => ({ ...o, recs: [] as FocusRecommendation[] }));
    for (const rec of data) out.find((o) => o.match(String(rec.slot)))!.recs.push(rec);
    return out.filter((o) => o.recs.length);
  }, [data, t]);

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
              <p className="text-[15px] leading-6 text-foreground">{t('focusStepsPage.emptyPlain', 'Your steps for today are being made.')}</p>
              <Button onClick={() => reload()} className="mt-4 rounded-full px-6">{t('focusStepsPage.refresh', 'Refresh')}</Button>
            </div>
          </div>
        )}

        <div className="mt-2">
          {groups.map((group) => (
            <section key={group.key} aria-labelledby={`steps-${group.key}`}>
              <h2 id={`steps-${group.key}`} className="mb-2 mt-6 px-1 text-[13px] font-semibold tracking-wide text-muted-foreground">{group.label}</h2>
              <ul className="space-y-2.5">
                {group.recs.map((rec) => {
                  const done = rec.status === 'completed';
                  const img = (rec.route && momentImageForPath(rec.route)) || savedWorkImage({ id: rec.id, kind: 'tool' });
                  const opens = !!rec.route && !rec.route.startsWith('/focus/action/');
                  const line = [rec.duration_min ? `${rec.duration_min} min` : null, rec.reason || rec.body].filter(Boolean).join(' · ');
                  return (
                    <li key={rec.id} className="flex items-center gap-3 rounded-3xl border border-card-border bg-card p-2.5">
                      <button
                        type="button"
                        onClick={() => (opens ? openStep(rec) : rec.route ? navigate(rec.route) : undefined)}
                        disabled={!rec.route}
                        className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest disabled:cursor-default"
                      >
                        <span className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl bg-muted">
                          {img && <img src={img} alt="" width={144} height={144} className={`h-full w-full object-cover ${done ? 'opacity-60' : ''}`} />}
                        </span>
                        <span className="min-w-0">
                          <span className={`block font-display text-[17px] leading-tight ${done ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{rec.title}</span>
                          {line && <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-muted-foreground">{line}</span>}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => { if (!done) complete(rec.id); }}
                        aria-pressed={done}
                        aria-label={done ? t('focusStepsPage.completedLabel', { title: rec.title, defaultValue: '{{title}}: done' }) : t('focusStepsPage.markDone', { title: rec.title, defaultValue: 'Mark {{title}} done' })}
                        className={`mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${done ? 'bg-forest text-background' : 'border-[1.5px] border-muted-foreground/40 hover:border-forest'}`}
                      >
                        {done && <Check className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
