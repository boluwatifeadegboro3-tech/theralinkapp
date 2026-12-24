import { fitsNow } from '@/lib/timeOfDayFit';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from '@/hooks/use-toast';
import { ArrowRight, Check, ChevronDown, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { usePersonalInsights } from '@/hooks/usePersonalInsights';
import { useFocusActionPlan, type FocusSlot } from '@/hooks/useFocusActionPlan';
import {
  goalAreaLabel,
  useActiveGoal,
  usePastGoals,
  useUpdateGoal,
  useDeleteGoal,
  useGoalProgressSince,
  daysBetween,
  goalMovement,
  computeCheckpoints,
  type GoalCheckpoint,
} from '@/hooks/useWellbeingGoal';
import { dailySteps, milestones } from '@/lib/focusGoalPlan';
import { format } from '@/lib/dateFormat';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useSay } from '@/i18n/plain';

const SLOT_LABEL_KEY: Partial<Record<FocusSlot, string>> = {
  right_now: 'focusGoal.active.slots.rightNow',
  later_today: 'focusGoal.active.slots.laterToday',
  this_afternoon: 'focusGoal.active.slots.thisAfternoon',
  tonight: 'focusGoal.active.slots.tonight',
};

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const BG = 'hsl(var(--cream))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };
const SUBTLE = { background: 'transparent', border: '1px solid var(--neutral-divider)' };

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Phase 6 — the active focus screen: day X of Y, movement against the
 * recorded starting point, what we are learning, and an honest review
 * when the timeframe runs out.
 */
export default function WellbeingGoal() {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  usePageMeta({
    title: `${t('focusGoal.active.title')} | Theralink`,
    description: t('focusGoal.active.description'),
  });

  const navigate = useNavigate();
  const { data: goal, isLoading, isError, refetch } = useActiveGoal();
  const { data: past } = usePastGoals();
  const { data: progressSince } = useGoalProgressSince(goal);
  const { data: insights } = usePersonalInsights();
  const { data: planRecs, loading: planLoading, complete: completeStep } = useFocusActionPlan();
  const update = useUpdateGoal();
  const deleteGoal = useDeleteGoal();
  const [reviewNote, setReviewNote] = useState('');
  const [earlierOpen, setEarlierOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  const handleDeletePast = (id: string) => {
    if (!window.confirm(t('focusGoal.active.confirmDelete'))) return;
    deleteGoal.mutate(id, {
      onError: () => toast({ title: t('focusGoal.active.deleteFailed'), variant: 'destructive' }),
    });
  };

  const current = progressSince?.current ?? null;
  const sinceStartedCount = progressSince?.checkInCount ?? 0;
  const dayNumber = goal ? Math.max(1, daysBetween(goal.started_on, todayIso()) + 1) : 0;
  const daysLeft = goal ? Math.max(0, daysBetween(todayIso(), goal.ends_on)) : 0;
  const due = goal ? daysLeft === 0 : false;
  const movement = goal ? goalMovement(goal, current) : null;

  const learning = (insights?.insights ?? []).filter(
    (i) => i.group === 'pattern' || i.group === 'helps',
  ).slice(0, 2);

  // The AI-personalized plan the dashboard already builds for this exact
  // goal (buildGoalConcern() in generate-focus-plan seeds it from the
  // goal's own statement/day-to-day context) — real steps, not a generic
  // 3-item catalog by area. Falls back to that static catalog only in the
  // rare case the plan hasn't produced any goal-tagged steps at all.
  // Ordered by time of day, and anything whose moment has passed is dropped.
  const SLOT_ORDER: Record<string, number> = { right_now: 0, later_today: 1, this_afternoon: 2, tonight: 3 };
  const goalSteps = fitsNow(planRecs.filter((r) => r.is_goal)).sort(
    (a, b) => (SLOT_ORDER[a.slot] ?? 1.5) - (SLOT_ORDER[b.slot] ?? 1.5),
  );
  const usingFallbackSteps = !planLoading && goalSteps.length === 0;

  const checkpoints = goal ? computeCheckpoints(goal) : [];
  const checkpointState = (cp: GoalCheckpoint): 'done' | 'current' | 'upcoming' => {
    const today = todayIso();
    if (cp.date < today) return 'done';
    const isNext = checkpoints.find((c) => c.date >= today) === cp;
    return isNext ? 'current' : 'upcoming';
  };
  const checkpointLabel = (kind: GoalCheckpoint['kind']) => t(`focusGoal.active.checkpoints.${kind}`);
  const checkpointBlurb = (kind: GoalCheckpoint['kind']) => t(`focusGoal.active.checkpointBlurbs.${kind}`);
  const activeCheckpoint = checkpoints.find((cp) => checkpointState(cp) === 'current') ?? null;

  const paused = goal?.status === 'paused';
  const pausedSince = paused ? ((goal as any).updated_at as string | undefined)?.slice(0, 10) : undefined;

  const resume = async () => {
    if (!goal) return;
    const pausedDays = pausedSince ? Math.max(0, daysBetween(pausedSince, todayIso())) : 0;
    const shift = (iso: string) => {
      const d = new Date(iso);
      d.setDate(d.getDate() + pausedDays);
      return d.toISOString().slice(0, 10);
    };
    await update.mutateAsync({
      id: goal.id,
      patch: { status: 'active', started_on: shift(goal.started_on), ends_on: shift(goal.ends_on) } as any,
    });
    toast({ title: t('focusGoal.active.resumed') });
  };

  const finish = async (outcome: 'continue' | 'new' | 'break') => {
    if (!goal) return;
    if (outcome === 'break') {
      // A break pauses the focus. Days stop counting and nothing ends.
      await update.mutateAsync({
        id: goal.id,
        patch: { status: 'paused', review_note: reviewNote || null, updated_at: new Date().toISOString() } as any,
      });
      toast({ title: t('focusGoal.active.pausedToast') });
      return;
    }
    await update.mutateAsync({
      id: goal.id,
      patch:
        outcome === 'continue'
          ? { review_note: reviewNote || null, review_outcome: 'continue' }
          : {
              status: 'completed',
              review_note: reviewNote || null,
              review_outcome: outcome,
              ended_at: new Date().toISOString(),
            },
    });
    if (outcome === 'continue') {
      const next = new Date();
      next.setDate(next.getDate() + goal.timeframe_days);
      await update.mutateAsync({
        id: goal.id,
        patch: { ends_on: next.toISOString().slice(0, 10) },
      });
      toast({ title: t('focusGoal.active.extended') });
    } else if (outcome === 'new') {
      navigate('/focus/new');
    } else {
      toast({ title: t('focusGoal.active.closed') });
    }
  };

  return (
    <div
      className="min-h-screen pb-28 md:pb-0"
      style={{ background: BG, color: INK, fontFamily: "var(--font-sans)" }}
    >

      <DesktopShell><PageHeader title={t('focusGoal.active.title')} /><main className="w-full px-4 py-6">
        <div className="w-full max-w-2xl mx-auto lg:mx-0 space-y-5">
          {isLoading ? (
            <div className="h-40 rounded-2xl animate-pulse" style={{ background: 'var(--neutral-skeleton)' }} />
          ) : isError && goal === undefined ? (
            <LoadFailed onRetry={() => { void refetch(); }} />
          ) : !goal ? (
            <div className="rounded-2xl p-6 text-center" style={CARD}>
              <p className="text-[16px] font-semibold" style={{ color: INK }}>
                {t('focusGoal.active.nothingInFocus')}
              </p>
              <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: INK_SOFT }}>
                {t('focusGoal.active.nothingInFocusBody')}
              </p>
              <Link
                to="/focus/new"
                className="inline-block mt-4 rounded-full px-5 py-2.5 text-[13.5px] font-semibold"
                style={{ background: FOREST, color: 'hsl(var(--card))' }}
              >
                {t('focusGoal.active.chooseYourFocus')}
              </Link>
            </div>
          ) : (
            <>
              <section className="rounded-2xl p-6" style={{ background: 'var(--positive-bg)', border: '1px solid var(--positive-border)' }}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: FOREST }}>
                  {paused ? t('launch.paused') : t('focusGoal.active.dayOf', { day: dayNumber, total: goal.timeframe_days })}
                </p>
                <p className="text-[20px] font-semibold leading-tight mt-1" style={{ color: INK }}>
                  {goal.statement}
                </p>
                <p className="text-[13px] mt-2" style={{ color: INK_SOFT }}>
                  {paused
                    ? t('launch.pausedBody')
                    : due ? t('focusGoal.active.timeframeUp') : t('focusGoal.active.daysToGo', { count: daysLeft })}
                </p>
                {paused ? (
                  <button
                    type="button"
                    onClick={resume}
                    className="mt-4 rounded-full px-5 py-2.5 text-[13.5px] font-semibold"
                    style={{ background: FOREST, color: 'hsl(var(--card))' }}
                  >
                    {t('launch.resume')}
                  </button>
                ) : (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1 mt-3 text-[13px] font-semibold"
                    style={{ color: FOREST }}
                  >
                    {t('focusGoal.active.goToTodaysFocus')}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </section>

              {!paused && (
                <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                    {t('focusGoal.active.todaysSteps')}
                  </p>
                  {planLoading && goalSteps.length === 0 ? (
                    <div className="space-y-2">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="h-14 rounded-xl animate-pulse" style={{ background: 'var(--neutral-skeleton)' }} />
                      ))}
                    </div>
                  ) : usingFallbackSteps ? (
                    <>
                    <p className="text-[11.5px] italic" style={{ color: MUTED }}>
                      {t('focusGoal.active.fallbackStepsNote')}
                    </p>
                    {dailySteps(goal.area_key).map((s) => (
                      <div key={s.title} className="flex items-center justify-between gap-3 py-2" style={{ borderTop: '1px solid var(--neutral-skeleton)' }}>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: FOREST }}>
                            {say('{{when}} · {{minutes}} min', { when: s.when, minutes: s.minutes })}
                          </p>
                          <p className="text-[14px] font-semibold" style={{ color: INK }}>{say(s.title)}</p>
                          <p className="text-[12.5px]" style={{ color: INK_SOFT }}>{say(s.why)}</p>
                        </div>
                        <Link
                          to={s.to}
                          className="shrink-0 rounded-full px-4 py-2 text-[12.5px] font-semibold"
                          style={{ background: FOREST, color: 'hsl(var(--card))' }}
                        >
                          {t('focusGoal.active.start')}
                        </Link>
                      </div>
                    ))}
                    </>
                  ) : (
                    goalSteps.map((r) => {
                      const done = r.status === 'completed';
                      const slotKey = SLOT_LABEL_KEY[r.slot] ?? 'focusGoal.active.slots.alsoToday';
                      return (
                        <div key={r.id} className="flex items-center justify-between gap-3 py-2" style={{ borderTop: '1px solid var(--neutral-skeleton)' }}>
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: FOREST }}>
                              {[t(slotKey), r.duration_min ? say('{{duration_min}} min', { duration_min: r.duration_min }) : null].filter(Boolean).join(' · ')}
                            </p>
                            <p className={`text-[14px] font-semibold ${done ? 'line-through opacity-60' : ''}`} style={{ color: INK }}>{r.title}</p>
                            {!done && <p className="text-[12.5px]" style={{ color: INK_SOFT }}>{r.reason || r.body}</p>}
                          </div>
                          {done ? (
                            <Check className="h-5 w-5 shrink-0" style={{ color: FOREST }} aria-hidden="true" />
                          ) : r.route ? (
                            <Link
                              to={r.route}
                              className="shrink-0 rounded-full px-4 py-2 text-[12.5px] font-semibold"
                              style={{ background: FOREST, color: 'hsl(var(--card))' }}
                            >
                              {t('focusGoal.active.start')}
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => completeStep(r.id)}
                              className="shrink-0 rounded-full px-4 py-2 text-[12.5px] font-semibold border"
                              style={{ borderColor: FOREST, color: FOREST, background: 'transparent' }}
                            >
                              {t('focusGoal.active.markDone')}
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                  {!usingFallbackSteps && goalSteps.length > 0 && (
                    <Link
                      to="/focus/steps"
                      className="block text-[11.5px] underline-offset-2 hover:underline"
                      style={{ color: FOREST }}
                    >
                      {t('focusGoal.active.stepsAlsoOnDashboard')}
                    </Link>
                  )}
                </section>
              )}

              {!paused && (
                <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                    {t('focusGoal.active.yourRoadmap')}
                  </p>
                  <div>
                    {milestones(goal.timeframe_days).map((m, i, all) => {
                      const isCurrent = dayNumber >= m.day && (i === all.length - 1 || dayNumber < all[i + 1].day);
                      const isDone = dayNumber > m.day && !isCurrent;
                      const isLast = i === all.length - 1;
                      return (
                        <div key={m.day} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <span
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10.5px] font-bold"
                              style={{
                                background: isDone ? FOREST : isCurrent ? 'var(--positive-bg)' : 'transparent',
                                border: isCurrent ? `1.5px solid ${FOREST}` : isDone ? 'none' : '1.5px solid var(--neutral-divider)',
                                color: isDone ? 'hsl(var(--card))' : isCurrent ? FOREST : MUTED,
                              }}
                            >
                              {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
                            </span>
                            {!isLast && (
                              <span
                                className="w-px flex-1"
                                style={{ background: isDone ? FOREST : 'var(--neutral-divider)', minHeight: 24 }}
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <div className={`min-w-0 ${isLast ? 'pb-0.5' : 'pb-4'}`}>
                            <p className="text-[11px] font-semibold" style={{ color: isCurrent ? FOREST : MUTED }}>{t('focusGoal.active.dayLabel', { day: m.day })}</p>
                            <p className="text-[13.5px] font-semibold" style={{ color: INK }}>{say(m.title)}</p>
                            <p className="text-[12.5px]" style={{ color: INK_SOFT }}>{say(m.body)}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {!paused && (
                <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                    {t('focusGoal.active.yourSchedule')}
                  </p>
                  <div className="flex items-stretch gap-1.5">
                    {checkpoints.map((cp) => {
                      const state = checkpointState(cp);
                      return (
                        <div key={cp.date} className="flex-1 flex flex-col items-center gap-1">
                          <div
                            className="h-2 w-full rounded-full"
                            style={{
                              background:
                                state === 'done' ? FOREST : state === 'current' ? 'var(--positive-border)' : 'var(--neutral-divider)',
                            }}
                          />
                          <span
                            className="text-[10.5px] font-semibold text-center leading-tight"
                            style={{ color: state === 'upcoming' ? MUTED : INK }}
                          >
                            {checkpointLabel(cp.kind)}
                          </span>
                          <span className="text-[10px] text-center leading-tight" style={{ color: MUTED }}>
                            {format(new Date(`${cp.date}T00:00:00`), 'MMM d')}
                          </span>
                          {state === 'current' && (
                            <span
                              className="text-[9px] font-semibold uppercase tracking-wide rounded-full px-1.5 py-0.5 mt-0.5"
                              style={{ background: 'var(--positive-bg)', color: FOREST }}
                            >
                              {t('focusGoal.active.youAreHere')}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {activeCheckpoint && (
                    <p className="text-[12.5px] leading-relaxed" style={{ color: INK_SOFT }}>
                      {checkpointBlurb(activeCheckpoint.kind)}
                    </p>
                  )}
                </section>
              )}

              <section className="rounded-2xl p-5" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {t('focusGoal.active.againstStartingPoint')}
                </p>
                <p className="text-[11.5px] mt-0.5" style={{ color: MUTED }}>
                  {t('focusGoal.active.scaleExplainer')}
                </p>
                {goal.baseline_value == null || current == null ? (
                  <p className="text-[13.5px] mt-2" style={{ color: INK_SOFT }}>
                    {t('focusGoal.active.notEnoughToCompare')}
                  </p>
                ) : (
                  <>
                    <p className="text-[15px] font-semibold mt-1.5" style={{ color: INK }}>
                      {t('focusGoal.active.nowVsStarted', { area: goalAreaLabel(t, goal.area_key), now: current, started: Number(goal.baseline_value) })}
                    </p>
                    <p className="text-[13.5px] mt-1" style={{ color: INK_SOFT }}>
                      {movement != null && Math.abs(movement) < 0.5
                        ? t('focusGoal.active.aboutTheSame')
                        : movement != null && movement > 0
                          ? t('focusGoal.active.better', { amount: movement })
                          : t('focusGoal.active.harder', { amount: Math.abs(movement ?? 0) })}
                    </p>
                    <p className="text-[11.5px] mt-1.5" style={{ color: MUTED }}>
                      {t('focusGoal.active.sinceStartedCount', { count: sinceStartedCount })}
                    </p>
                  </>
                )}
                <Link
                  to={`/progress/area/${goal.area_key}`}
                  className="inline-block mt-3 text-[12.5px] font-medium"
                  style={{ color: FOREST }}
                >
                  {t('focusGoal.active.seeTheDetail')}
                </Link>
              </section>

              {learning.length > 0 && (
                <section className="rounded-2xl p-5 space-y-2" style={CARD}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                    {t('focusGoal.active.whatWeAreLearning')}
                  </p>
                  {learning.map((i) => (
                    <div key={i.id}>
                      <p className="text-[13.5px] font-semibold" style={{ color: INK }}>{i.title}</p>
                      <p className="text-[13px]" style={{ color: INK_SOFT }}>{i.body}</p>
                    </div>
                  ))}
                  <Link to="/progress" className="inline-block text-[12.5px] font-medium" style={{ color: FOREST }}>
                    {t('focusGoal.active.allYourInsights')}
                  </Link>
                </section>
              )}

              <section className={due ? 'rounded-2xl p-5' : 'rounded-xl p-4'} style={due ? CARD : SUBTLE}>
                {due ? (
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                      {t('focusGoal.active.yourReview')}
                    </p>
                    <p className="text-[13.5px]" style={{ color: INK_SOFT }}>
                      {t('focusGoal.active.howDidItGo')}
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setReviewOpen((v) => !v)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                      {t('focusGoal.active.endThisEarly')}
                    </p>
                    <ChevronDown
                      className="h-4 w-4 transition-transform"
                      style={{ color: MUTED, transform: reviewOpen ? 'rotate(180deg)' : 'none' }}
                    />
                  </button>
                )}
                {(due || reviewOpen) && (
                  <div className="mt-3 space-y-3">
                    <textarea
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value.slice(0, 500))}
                      placeholder={t('focusGoal.active.reviewPlaceholder')}
                      rows={3}
                      className="w-full rounded-xl p-3 text-[13.5px] outline-none"
                      style={{ background: 'var(--neutral-paper)', border: '1px solid var(--neutral-divider)', color: INK }}
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => finish('continue')}
                        className="rounded-full px-4 py-2 text-[13px] font-semibold"
                        style={{ background: FOREST, color: 'hsl(var(--card))' }}
                      >
                        {t('focusGoal.active.keepGoing')}
                      </button>
                      <button
                        type="button"
                        onClick={() => finish('new')}
                        className="rounded-full px-4 py-2 text-[13px] font-semibold"
                        style={{ background: '#f2efe8', color: INK }}
                      >
                        {t('focusGoal.active.newFocus')}
                      </button>
                      <button
                        type="button"
                        onClick={() => finish('break')}
                        className="rounded-full px-4 py-2 text-[13px] font-semibold"
                        style={{ background: '#f2efe8', color: INK_SOFT }}
                      >
                        {t('focusGoal.active.takeABreak')}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}

          {past && past.length > 0 && (
            <section className="rounded-xl p-4" style={SUBTLE}>
              <button
                type="button"
                onClick={() => setEarlierOpen((v) => !v)}
                className="flex w-full items-center justify-between text-left"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {t('focusGoal.active.earlierFocusesCount', { count: past.length })}
                </p>
                <ChevronDown
                  className="h-4 w-4 transition-transform"
                  style={{ color: MUTED, transform: earlierOpen ? 'rotate(180deg)' : 'none' }}
                />
              </button>
              {earlierOpen && (
                <div className="mt-2 space-y-2">
                  {past.map((g) => (
                    <details key={g.id} className="group py-1.5" style={{ borderTop: '1px solid var(--neutral-skeleton)' }}>
                      <summary className="cursor-pointer list-none flex items-start justify-between gap-2">
                        <div className="flex items-start gap-1.5 min-w-0">
                          <ChevronDown
                            className="h-3.5 w-3.5 shrink-0 mt-1 transition-transform group-open:rotate-180"
                            style={{ color: MUTED }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-semibold" style={{ color: INK }}>{g.statement}</p>
                            <p className="text-[12.5px]" style={{ color: MUTED }}>
                              {t('focusGoal.active.earlierFocusMeta', { area: goalAreaLabel(t, g.area_key), started: g.started_on, ended: g.ends_on })}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            handleDeletePast(g.id);
                          }}
                          aria-label={t('focusGoal.active.deleteFocus')}
                          title={t('focusGoal.active.deleteFocus')}
                          className="shrink-0 p-1.5 rounded-lg"
                          style={{ color: MUTED }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </summary>
                      <div className="mt-2 space-y-1 text-[13px]" style={{ color: INK_SOFT }}>
                        {g.desired_outcome && <p>{t('focusGoal.active.pastAim', { outcome: g.desired_outcome })}</p>}
                        <p>{t('focusGoal.active.pastLength', { count: g.timeframe_days })}</p>
                        <p>
                          {g.baseline_value != null
                            ? t('focusGoal.active.pastStartingPoint', { value: Number(g.baseline_value) })
                            : t('focusGoal.active.pastStartingPointUnknown')}
                        </p>
                        {g.review_note && <p>{t('focusGoal.active.pastReview', { note: g.review_note })}</p>}
                        <Link to={`/progress/area/${g.area_key}`} className="inline-block font-medium" style={{ color: FOREST }}>
                          {t('focusGoal.active.seeTheDetail')}
                        </Link>
                      </div>
                    </details>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
