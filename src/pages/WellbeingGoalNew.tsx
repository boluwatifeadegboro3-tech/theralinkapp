import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useWellbeingAreas, AREA_META, type AreaKey } from '@/hooks/useWellbeingAreas';
import {
  GOAL_AREAS,
  OUTCOME_OPTIONS,
  TIMEFRAME_OPTIONS,
  goalAreaLabel,
  suggestStatement,
  useCreateGoal,
} from '@/hooks/useWellbeingGoal';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const BG = 'hsl(var(--cream))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

/** Phase 6 — choose one wellbeing area to focus on, with a recorded starting point. */
export default function WellbeingGoalNew() {
  usePageMeta({
    title: 'Choose your focus | Theralink',
    description: 'Pick one area of wellbeing to work on, with a timeframe and a starting point.',
  });

  const navigate = useNavigate();
  const { data: areas } = useWellbeingAreas('30d');
  const create = useCreateGoal();

  const [areaKey, setAreaKey] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<string>(OUTCOME_OPTIONS[0]);
  const [statement, setStatement] = useState('');
  const [timeframe, setTimeframe] = useState(30);

  // Recommended areas come from the last 30 days of check-ins, not a guess.
  const recommended = useMemo(() => {
    if (!areas) return [];
    return areas.areas
      .filter((a) => a.current != null && (a.direction === 'needs_attention' || a.direction === 'mixed'))
      .sort((a, b) => (a.current ?? 10) - (b.current ?? 10))
      .slice(0, 3)
      .map((a) => a.key as string);
  }, [areas]);

  const baseline = areaKey ? areas?.byKey[areaKey as AreaKey]?.current ?? null : null;
  const effectiveStatement = statement.trim() || (areaKey ? suggestStatement(areaKey, outcome) : '');

  const submit = async () => {
    if (!areaKey) return;
    try {
      await create.mutateAsync({
        areaKey,
        outcome,
        statement: effectiveStatement,
        timeframeDays: timeframe,
        baseline,
      });
      toast.success('Your focus is set');
      navigate('/focus/goal', { replace: true });
    } catch {
      toast.error("We couldn't save that. Please try again.");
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
        <h1 className="font-semibold text-lg flex-1" style={{ color: INK }}>Choose your focus</h1>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-6">
        <div className="w-full max-w-2xl mx-auto space-y-5">
          <p className="text-[13.5px] leading-relaxed" style={{ color: INK_SOFT }}>
            One area at a time. We record where you are starting from today so that, at the end, you can
            see what actually changed.
          </p>

          <section className="rounded-2xl p-5 space-y-3" style={CARD}>
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
              1. What do you want to work on?
            </p>
            {recommended.length > 0 && (
              <p className="text-[12.5px]" style={{ color: MUTED }}>
                Suggested from your recent check-ins.
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[...recommended, ...GOAL_AREAS.filter((k) => !recommended.includes(k))].map((key) => {
                const active = key === areaKey;
                const meta = AREA_META[key as AreaKey];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAreaKey(key)}
                    aria-pressed={active}
                    className="rounded-xl p-3 text-left transition-colors"
                    style={{
                      background: active ? '#eef6f1' : '#faf8f3',
                      border: `1px solid ${active ? '#c8e0d4' : '#ece9e0'}`,
                    }}
                  >
                    <span className="text-[13.5px] font-semibold block" style={{ color: INK }}>
                      {meta?.label ?? key}
                      {recommended.includes(key) && (
                        <span className="ml-2 text-[10.5px] font-semibold" style={{ color: FOREST }}>
                          suggested
                        </span>
                      )}
                    </span>
                    <span className="text-[12.5px] block mt-0.5" style={{ color: INK_SOFT }}>
                      {meta?.meaning}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {areaKey && (
            <>
              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  2. What would better look like?
                </p>
                <div className="space-y-2">
                  {OUTCOME_OPTIONS.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => setOutcome(o)}
                      aria-pressed={o === outcome}
                      className="w-full rounded-xl p-3 text-left text-[13.5px]"
                      style={{
                        background: o === outcome ? '#eef6f1' : '#faf8f3',
                        border: `1px solid ${o === outcome ? '#c8e0d4' : '#ece9e0'}`,
                        color: INK,
                      }}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  3. Your goal, in your words
                </p>
                <textarea
                  value={statement}
                  onChange={(e) => setStatement(e.target.value.slice(0, 200))}
                  placeholder={suggestStatement(areaKey, outcome)}
                  rows={3}
                  className="w-full rounded-xl p-3 text-[13.5px] outline-none"
                  style={{ background: '#faf8f3', border: '1px solid #ece9e0', color: INK }}
                />
                <p className="text-[12px]" style={{ color: MUTED }}>
                  Leave it blank to use the suggestion.
                </p>
              </section>

              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  4. How long?
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {TIMEFRAME_OPTIONS.map((t) => (
                    <button
                      key={t.days}
                      type="button"
                      onClick={() => setTimeframe(t.days)}
                      aria-pressed={t.days === timeframe}
                      className="rounded-xl p-3 text-left"
                      style={{
                        background: t.days === timeframe ? '#eef6f1' : '#faf8f3',
                        border: `1px solid ${t.days === timeframe ? '#c8e0d4' : '#ece9e0'}`,
                      }}
                    >
                      <span className="text-[13.5px] font-semibold block" style={{ color: INK }}>{t.label}</span>
                      <span className="text-[11.5px] block mt-0.5" style={{ color: INK_SOFT }}>{t.blurb}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl p-5" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  Your starting point
                </p>
                <p className="text-[13.5px] mt-2" style={{ color: INK_SOFT }}>
                  {baseline != null
                    ? `${goalAreaLabel(areaKey)} is sitting at ${baseline} out of 10 over the last 30 days. That is what we will compare against.`
                    : `We do not have enough check-ins to set a starting point for ${goalAreaLabel(areaKey).toLowerCase()} yet — we will record one as soon as you check in.`}
                </p>
              </section>

              <button
                type="button"
                onClick={submit}
                disabled={create.isPending}
                className="w-full rounded-full px-5 py-3 text-[14px] font-semibold disabled:opacity-60"
                style={{ background: FOREST, color: '#fff' }}
              >
                {create.isPending ? 'Setting your focus…' : 'Start this focus'}
              </button>
            </>
          )}
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
