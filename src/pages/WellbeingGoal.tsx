import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useWellbeingAreas, type AreaKey } from '@/hooks/useWellbeingAreas';
import { usePersonalInsights } from '@/hooks/usePersonalInsights';
import {
  goalAreaLabel,
  useActiveGoal,
  usePastGoals,
  useUpdateGoal,
  daysBetween,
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
  usePageMeta({
    title: 'Your focus | Theralink',
    description: 'Track the one wellbeing area you chose to work on.',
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
      toast.success('Focus extended');
    } else if (outcome === 'new') {
      navigate('/focus/new');
    } else {
      toast.success('Focus closed. You can pick a new one whenever you want.');
    }
  };

  return (
    <div
      className="min-h-screen pb-28 md:pb-0"
      style={{ background: BG, color: INK, fontFamily: "'Outfit', sans-serif" }}
    >
      <header
        className="sticky top-0 z-10 backdrop-blur-sm border-b px-4 py-3 flex items-center gap-3"
        style={{ background: 'rgba(250,248,243,0.92)', borderColor: '#ece9e0' }}
      >
        <SmartBackButton label="" size="icon" ariaLabel="Back" />
        <h1 className="font-semibold text-lg flex-1" style={{ color: INK }}>Your focus</h1>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-6">
        <div className="w-full max-w-2xl mx-auto space-y-5">
          {isLoading ? (
            <div className="h-40 rounded-2xl animate-pulse" style={{ background: '#f0ece3' }} />
          ) : !goal ? (
            <div className="rounded-2xl p-6 text-center" style={CARD}>
              <p className="text-[16px] font-semibold" style={{ color: INK }}>
                Nothing in focus right now
              </p>
              <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: INK_SOFT }}>
                Pick one area of your wellbeing to work on. We will record where you are starting from,
                then show you what changes.
              </p>
              <Link
                to="/focus/new"
                className="inline-block mt-4 rounded-full px-5 py-2.5 text-[13.5px] font-semibold"
                style={{ background: FOREST, color: '#fff' }}
              >
                Choose your focus
              </Link>
            </div>
          ) : (
            <>
              <section className="rounded-2xl p-6" style={{ background: '#eef6f1', border: '1px solid #c8e0d4' }}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: FOREST }}>
                  Day {dayNumber} of {goal.timeframe_days}
                </p>
                <p className="text-[20px] font-semibold leading-tight mt-1" style={{ color: INK }}>
                  {goal.statement}
                </p>
                <p className="text-[13px] mt-2" style={{ color: INK_SOFT }}>
                  {due ? 'Your timeframe is up — time to look back.' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} to go.`}
                </p>
              </section>

              <section className="rounded-2xl p-5" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  Against your starting point
                </p>
                {goal.baseline_value == null || current == null ? (
                  <p className="text-[13.5px] mt-2" style={{ color: INK_SOFT }}>
                    Not enough check-ins yet to compare. Keep checking in and this fills itself in.
                  </p>
                ) : (
                  <>
                    <p className="text-[15px] font-semibold mt-1.5" style={{ color: INK }}>
                      {goalAreaLabel(goal.area_key)}: {current} now, {Number(goal.baseline_value)} when you started
                    </p>
                    <p className="text-[13.5px] mt-1" style={{ color: INK_SOFT }}>
                      {movement != null && Math.abs(movement) < 0.5
                        ? 'About the same so far — that is normal early on.'
                        : movement != null && movement > 0
                          ? `${movement} better than when you started.`
                          : `${Math.abs(movement ?? 0)} harder than when you started.`}
                    </p>
                  </>
                )}
                <Link
                  to={`/progress/area/${goal.area_key}`}
                  className="inline-block mt-3 text-[12.5px] font-medium"
                  style={{ color: FOREST }}
                >
                  See the detail
                </Link>
              </section>

              {learning.length > 0 && (
                <section className="rounded-2xl p-5 space-y-2" style={CARD}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                    What we are learning
                  </p>
                  {learning.map((i) => (
                    <div key={i.id}>
                      <p className="text-[13.5px] font-semibold" style={{ color: INK }}>{i.title}</p>
                      <p className="text-[13px]" style={{ color: INK_SOFT }}>{i.body}</p>
                    </div>
                  ))}
                  <Link to="/insights" className="inline-block text-[12.5px] font-medium" style={{ color: FOREST }}>
                    All your insights
                  </Link>
                </section>
              )}

              <section className="rounded-2xl p-5" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  Today's support
                </p>
                <p className="text-[13.5px] mt-2" style={{ color: INK_SOFT }}>
                  Your daily focus already picks steps based on how you have been. Anything you finish here
                  counts towards this goal.
                </p>
                <Link
                  to="/dashboard"
                  className="inline-block mt-3 rounded-full px-4 py-2 text-[13px] font-semibold"
                  style={{ background: FOREST, color: '#fff' }}
                >
                  Go to today's focus
                </Link>
              </section>

              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {due ? 'Your review' : 'End this early'}
                </p>
                {due && (
                  <p className="text-[13.5px]" style={{ color: INK_SOFT }}>
                    How did it go? Anything you write here stays private to you.
                  </p>
                )}
                <textarea
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value.slice(0, 500))}
                  placeholder="What changed? What helped?"
                  rows={3}
                  className="w-full rounded-xl p-3 text-[13.5px] outline-none"
                  style={{ background: '#faf8f3', border: '1px solid #ece9e0', color: INK }}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => finish('continue')}
                    className="rounded-full px-4 py-2 text-[13px] font-semibold"
                    style={{ background: FOREST, color: '#fff' }}
                  >
                    Keep going
                  </button>
                  <button
                    type="button"
                    onClick={() => finish('new')}
                    className="rounded-full px-4 py-2 text-[13px] font-semibold"
                    style={{ background: '#f2efe8', color: INK }}
                  >
                    New focus
                  </button>
                  <button
                    type="button"
                    onClick={() => finish('break')}
                    className="rounded-full px-4 py-2 text-[13px] font-semibold"
                    style={{ background: '#f2efe8', color: INK_SOFT }}
                  >
                    Take a break
                  </button>
                </div>
              </section>
            </>
          )}

          {past && past.length > 0 && (
            <section className="rounded-2xl p-5 space-y-2" style={CARD}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                Earlier focuses
              </p>
              {past.map((g) => (
                <div key={g.id} className="py-1.5" style={{ borderTop: '1px solid #f0ece3' }}>
                  <p className="text-[13.5px] font-semibold" style={{ color: INK }}>{g.statement}</p>
                  <p className="text-[12.5px]" style={{ color: MUTED }}>
                    {goalAreaLabel(g.area_key)} · {g.started_on} to {g.ends_on}
                  </p>
                </div>
              ))}
            </section>
          )}
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
