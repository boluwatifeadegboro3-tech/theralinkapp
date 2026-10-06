import { useState } from 'react';
import { dailySteps, milestones } from '@/lib/focusGoalPlan';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useWellbeingAreas, type AreaKey } from '@/hooks/useWellbeingAreas';
import { usePersonalInsights } from '@/hooks/usePersonalInsights';
import {
  goalAreaLabel,
  useActiveGoal,
  usePastGoals,
  useUpdateGoal,
  daysBetween,
  computeCheckpoints,
  type GoalCheckpoint,
} from '@/hooks/useWellbeingGoal';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const BG = 'hsl(var(--cream))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Phase 6 — the active focus screen: day X of Y, movement against the
 * recorded starting point, what we are learning, and an honest review
 * when the timeframe runs out.
 */
export default function WellbeingGoal() {
  const { t } = useTranslation('dashboard');
  usePageMeta({
    title: `${t('focusGoal.active.title')} | Theralink`,
    description: t('focusGoal.active.description'),
  });

  const navigate = useNavigate();
  const { data: goal, isLoading } = useActiveGoal();
  const { data: past } = usePastGoals();
  const { data: areas } = useWellbeingAreas('30d');
  const { data: insights } = usePersonalInsights();
  const update = useUpdateGoal();
  const [reviewNote, setReviewNote] = useState('');

  const current = goal ? areas?.byKey[goal.area_key as AreaKey]?.current ?? null : null;
  const dayNumber = goal ? Math.max(1, daysBetween(goal.started_on, todayIso()) + 1) : 0;
  const daysLeft = goal ? Math.max(0, daysBetween(todayIso(), goal.ends_on)) : 0;
  const due = goal ? daysLeft === 0 : false;
  const movement =
    goal && current != null && goal.baseline_value != null
      ? Math.round((current - Number(goal.baseline_value)) * 10) / 10
      : null;

  const learning = (insights?.insights ?? []).filter(
    (i) => i.group === 'pattern' || i.group === 'helps',
  ).slice(0, 2);

  const checkpoints = goal ? computeCheckpoints(goal) : [];
  const checkpointState = (cp: GoalCheckpoint): 'done' | 'current' | 'upcoming' => {
    const today = todayIso();
    if (cp.date < today) return 'done';
    const isNext = checkpoints.find((c) => c.date >= today) === cp;
    return isNext ? 'current' : 'upcoming';
  };
  const checkpointLabel = (kind: GoalCheckpoint['kind']) => t(`focusGoal.active.checkpoints.${kind}`);

  const finish = async (outcome: 'continue' | 'new' | 'break') => {
    if (!goal) return;
    await update.mutateAsync({
      id: goal.id,
      patch:
        outcome === 'continue'
          ? { review_note: reviewNote || null, review_outcome: 'continue' }
          : {
              status: outcome === 'break' ? 'ended' : 'completed',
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
      toast.success(t('focusGoal.active.extended'));
    } else if (outcome === 'new') {
      navigate('/focus/new');
    } else {
      toast.success(t('focusGoal.active.closed'));
    }
  };

  return (
    <div
      className="min-h-screen pb-28 md:pb-0"
      style={{ background: BG, color: INK, fontFamily: "'Outfit', sans-serif" }}
    >
      <PageHeader title={t('focusGoal.active.title')} />

      <DesktopShell><main className="w-full px-4 py-6">
        <div className="w-full max-w-2xl mx-auto lg:mx-0 space-y-5">
          {isLoading ? (
            <div className="h-40 rounded-2xl animate-pulse" style={{ background: 'var(--neutral-skeleton)' }} />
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
                  {t('focusGoal.active.dayOf', { day: dayNumber, total: goal.timeframe_days })}
                </p>
                <p className="text-[20px] font-semibold leading-tight mt-1" style={{ color: INK }}>
                  {goal.statement}
                </p>
                <p className="text-[13px] mt-2" style={{ color: INK_SOFT }}>
                  {due ? t('focusGoal.active.timeframeUp') : t('focusGoal.active.daysToGo', { count: daysLeft })}
                </p>
              </section>

              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {t('focusGoal.active.yourSchedule')}
                </p>
                <div className="flex items-stretch gap-1.5">
                  {checkpoints.map((cp) => {
                    const state = checkpointState(cp);
                    return (
                      <div key={cp.date} className="flex-1 flex flex-col items-center gap-1.5">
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
                        <span className="text-[10px]" style={{ color: MUTED }}>
                          {t('focusGoal.active.checkpointDay', { count: cp.dayNumber })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl p-5" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {t('focusGoal.active.againstStartingPoint')}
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
                  <Link to="/insights" className="inline-block text-[12.5px] font-medium" style={{ color: FOREST }}>
                    {t('focusGoal.active.allYourInsights')}
                  </Link>
                </section>
              )}

              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>Your daily schedule</p>
                <p className="text-[13px]" style={{ color: INK_SOFT }}>Come back at these times. Each step is short and moves you toward your focus.</p>
                {dailySteps(goal.area_key).map((st) => (
                  <div key={st.title} className="flex items-center gap-3 rounded-xl p-3" style={{ background: 'var(--neutral-paper)', border: '1px solid var(--neutral-divider)' }}>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: FOREST }}>{st.when} · {st.minutes} min</p>
                      <p className="text-[14px] font-semibold" style={{ color: INK }}>{st.title}</p>
                      <p className="text-[12.5px]" style={{ color: INK_SOFT }}>{st.why}</p>
                    </div>
                    <Link to={st.to} className="shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold" style={{ background: FOREST, color: 'hsl(var(--card))' }}>Start</Link>
                  </div>
                ))}
              </section>

              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>Your roadmap</p>
                {milestones(goal.timeframe_days).map((m) => {
                  const done = dayNumber > m.day;
                  const now = !done && dayNumber >= m.day - Math.max(1, Math.round(goal.timeframe_days * 0.125)) && dayNumber <= m.day;
                  return (
                    <div key={m.title} className="flex gap-3">
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: done || now ? FOREST : 'var(--neutral-divider)' }} />
                      <div>
                        <p className="text-[13.5px] font-semibold" style={{ color: INK }}>Day {m.day}: {m.title}</p>
                        <p className="text-[12.5px]" style={{ color: INK_SOFT }}>{m.body}</p>
                      </div>
                    </div>
                  );
                })}
              </section>

              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {due ? t('focusGoal.active.yourReview') : t('focusGoal.active.endThisEarly')}
                </p>
                {due && (
                  <p className="text-[13.5px]" style={{ color: INK_SOFT }}>
                    {t('focusGoal.active.howDidItGo')}
                  </p>
                )}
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
              </section>
            </>
          )}

          {past && past.length > 0 && (
            <section className="rounded-2xl p-5 space-y-2" style={CARD}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                {t('focusGoal.active.earlierFocuses')}
              </p>
              {past.map((g) => (
                <details key={g.id} className="py-1.5" style={{ borderTop: '1px solid var(--neutral-skeleton)' }}>
                  <summary className="cursor-pointer list-none">
                    <p className="text-[13.5px] font-semibold" style={{ color: INK }}>{g.statement}</p>
                    <p className="text-[12.5px]" style={{ color: MUTED }}>
                      {t('focusGoal.active.earlierFocusMeta', { area: goalAreaLabel(t, g.area_key), started: g.started_on, ended: g.ends_on })}
                    </p>
                  </summary>
                  <div className="mt-2 space-y-1 text-[13px]" style={{ color: INK_SOFT }}>
                    {g.desired_outcome && <p>Aim: {g.desired_outcome}</p>}
                    <p>Length: {g.timeframe_days} days</p>
                    <p>Starting point: {g.baseline_value != null ? `${Number(g.baseline_value)}/10` : 'not recorded'}</p>
                    {g.review_note && <p>Your review: {g.review_note}</p>}
                    <Link to={`/progress/area/${g.area_key}`} className="inline-block font-medium" style={{ color: FOREST }}>See this area's progress</Link>
                  </div>
                </details>
              ))}
            </section>
          )}
        </div>
      </main>

      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
