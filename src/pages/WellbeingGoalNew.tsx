import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { AREA_OUTCOMES } from '@/lib/focusGoalPlan';
import { useWellbeingAreas, areaMeta, type AreaKey } from '@/hooks/useWellbeingAreas';
import {
  GOAL_AREAS,
  OUTCOME_OPTIONS,
  outcomeLabel,
  timeframeOptions,
  goalAreaLabel,
  suggestStatement,
  useCreateGoal,
  clampTimeframeDays,
} from '@/hooks/useWellbeingGoal';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const BG = 'hsl(var(--cream))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

/** Phase 6 — choose one wellbeing area to focus on, with a recorded starting point. */
export default function WellbeingGoalNew() {
  const { t } = useTranslation('dashboard');
  usePageMeta({
    title: `${t('focusGoal.new.title')} | Theralink`,
    description: t('focusGoal.new.description'),
  });

  const navigate = useNavigate();
  const { data: areas } = useWellbeingAreas('30d');
  const create = useCreateGoal();

  const [areaKey, setAreaKey] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<string>(OUTCOME_OPTIONS[0]);
  const [statement, setStatement] = useState('');
  const [context, setContext] = useState('');
  const [timeframe, setTimeframe] = useState(30);
  const [isCustomTimeframe, setIsCustomTimeframe] = useState(false);
  const [isCustomOutcome, setIsCustomOutcome] = useState(false);
  const guard = useUnsavedChangesGuard(!create.isPending && (areaKey !== null || statement.trim().length > 0 || context.trim().length > 0));

  // Recommended areas come from the last 30 days of check-ins, not a guess.
  const recommended = useMemo(() => {
    if (!areas) return [];
    return areas.areas
      .filter((a) => a.current != null && (a.direction === 'needs_attention' || a.direction === 'mixed'))
      .sort((a, b) => (a.current ?? 10) - (b.current ?? 10))
      .slice(0, 3)
      .map((a) => a.key as string);
  }, [areas]);

  const outcomes = areaKey ? AREA_OUTCOMES[areaKey] ?? OUTCOME_OPTIONS : OUTCOME_OPTIONS;
  const pickArea = (k: string) => { setAreaKey(k); setOutcome((AREA_OUTCOMES[k] ?? OUTCOME_OPTIONS)[0]); };
  const baseline = areaKey ? areas?.byKey[areaKey as AreaKey]?.current ?? null : null;
  const effectiveStatement = statement.trim() || (areaKey ? suggestStatement(t, areaKey, outcome) : '');

  const submit = async () => {
    if (!areaKey) return;
    try {
      await create.mutateAsync({
        areaKey,
        outcome,
        statement: effectiveStatement,
        context,
        timeframeDays: timeframe,
        baseline,
      });
      toast({ title: t('focusGoal.new.saved') });
      guard.allowNavigation();
      navigate('/focus/goal', { replace: true });
    } catch {
      toast({ title: t('focusGoal.new.saveFailed'), variant: 'destructive' });
    }
  };

  return (
    <div
      className="min-h-screen pb-28 md:pb-0"
      style={{ background: BG, color: INK, fontFamily: "var(--font-sans)" }}
    >
      <PageHeader title={t('focusGoal.new.title')} />
      <UnsavedChangesDialog guard={guard} whatIsLost={t('focusGoal.new.unsavedWhat', 'the goal you started')} />

      <DesktopShell><main className="w-full px-4 py-6">
        <div className="w-full max-w-2xl mx-auto lg:mx-0 space-y-5">
          <p className="text-[13.5px] leading-relaxed" style={{ color: INK_SOFT }}>
            {t('focusGoal.new.intro')}
          </p>

          <section className="rounded-2xl p-5 space-y-3" style={CARD}>
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
              {t('focusGoal.new.step1')}
            </p>
            {recommended.length > 0 && (
              <p className="text-[12.5px]" style={{ color: MUTED }}>
                {t('focusGoal.new.suggestedFromCheckIns')}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[...recommended, ...GOAL_AREAS.filter((k) => !recommended.includes(k))].map((key) => {
                const active = key === areaKey;
                const meta = areaMeta(t, key as AreaKey);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => pickArea(key)}
                    aria-pressed={active}
                    className="rounded-xl p-3 text-left transition-colors"
                    style={{
                      background: active ? 'var(--positive-bg)' : 'var(--neutral-paper)',
                      border: `1px solid ${active ? 'var(--positive-border)' : 'var(--neutral-divider)'}`,
                    }}
                  >
                    <span className="text-[13.5px] font-semibold block" style={{ color: INK }}>
                      {meta?.label ?? key}
                      {recommended.includes(key) && (
                        <span className="ml-2 text-[10.5px] font-semibold" style={{ color: FOREST }}>
                          {t('focusGoal.new.suggested')}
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
                  {t('focusGoal.new.step2')}
                </p>
                <div className="space-y-2">
                  {outcomes.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => {
                        setOutcome(o);
                        setIsCustomOutcome(false);
                      }}
                      aria-pressed={!isCustomOutcome && o === outcome}
                      className="w-full rounded-xl p-3 text-left text-[13.5px]"
                      style={{
                        background: !isCustomOutcome && o === outcome ? 'var(--positive-bg)' : 'var(--neutral-paper)',
                        border: `1px solid ${!isCustomOutcome && o === outcome ? 'var(--positive-border)' : 'var(--neutral-divider)'}`,
                        color: INK,
                      }}
                    >
                      {outcomeLabel(t, o)}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomOutcome(true);
                      if (!isCustomOutcome && OUTCOME_OPTIONS.includes(outcome)) setOutcome('');
                    }}
                    aria-pressed={isCustomOutcome}
                    className="w-full rounded-xl p-3 text-left text-[13.5px]"
                    style={{
                      background: isCustomOutcome ? 'var(--positive-bg)' : 'var(--neutral-paper)',
                      border: `1px solid ${isCustomOutcome ? 'var(--positive-border)' : 'var(--neutral-divider)'}`,
                      color: INK,
                    }}
                  >
                    {t('focusGoal.new.writeYourOwnOutcome')}
                  </button>
                </div>
                {isCustomOutcome && (
                  <textarea
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value.slice(0, 120))}
                    placeholder={t('focusGoal.new.customOutcomePlaceholder')}
                    rows={2}
                    className="w-full rounded-xl p-3 text-[13.5px] outline-none"
                    style={{ background: 'var(--neutral-paper)', border: '1px solid var(--neutral-divider)', color: INK }}
                  />
                )}
              </section>

              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {t('focusGoal.new.step3')}
                </p>
                <p className="text-[12px]" style={{ color: MUTED }}>
                  {t('focusGoal.new.leaveBlank')}
                </p>
                <textarea
                  value={statement}
                  onChange={(e) => setStatement(e.target.value.slice(0, 200))}
                  placeholder={suggestStatement(t, areaKey, outcome)}
                  rows={3}
                  className="w-full rounded-xl p-3 text-[13.5px] outline-none"
                  style={{ background: 'var(--neutral-paper)', border: '1px solid var(--neutral-divider)', color: INK }}
                />
              </section>

              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {t('focusGoal.new.step3b')}
                </p>
                <p className="text-[12.5px]" style={{ color: MUTED }}>
                  {t('focusGoal.new.contextWhy')}
                </p>
                <textarea
                  value={context}
                  onChange={(e) => setContext(e.target.value.slice(0, 500))}
                  placeholder={t('focusGoal.new.contextPlaceholder')}
                  rows={4}
                  className="w-full rounded-xl p-3 text-[13.5px] outline-none"
                  style={{ background: 'var(--neutral-paper)', border: '1px solid var(--neutral-divider)', color: INK }}
                />
                <p className="text-[12px]" style={{ color: MUTED }}>
                  {t('focusGoal.new.leaveBlank')}
                </p>
              </section>

              <section className="rounded-2xl p-5 space-y-3" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {t('focusGoal.new.step4')}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {timeframeOptions(t).map((tf) => (
                    <button
                      key={tf.days}
                      type="button"
                      onClick={() => {
                        setTimeframe(tf.days);
                        setIsCustomTimeframe(false);
                      }}
                      aria-pressed={!isCustomTimeframe && tf.days === timeframe}
                      className="rounded-xl p-3 text-left"
                      style={{
                        background: !isCustomTimeframe && tf.days === timeframe ? 'var(--positive-bg)' : 'var(--neutral-paper)',
                        border: `1px solid ${!isCustomTimeframe && tf.days === timeframe ? 'var(--positive-border)' : 'var(--neutral-divider)'}`,
                      }}
                    >
                      <span className="text-[13.5px] font-semibold block" style={{ color: INK }}>{tf.label}</span>
                      <span className="text-[11.5px] block mt-0.5" style={{ color: INK_SOFT }}>{tf.blurb}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setIsCustomTimeframe(true)}
                  aria-pressed={isCustomTimeframe}
                  className="w-full rounded-xl p-3 text-left"
                  style={{
                    background: isCustomTimeframe ? 'var(--positive-bg)' : 'var(--neutral-paper)',
                    border: `1px solid ${isCustomTimeframe ? 'var(--positive-border)' : 'var(--neutral-divider)'}`,
                  }}
                >
                  <span className="text-[13.5px] font-semibold block" style={{ color: INK }}>
                    {t('focusGoal.new.customDuration')}
                  </span>
                  <span className="text-[11.5px] block mt-0.5" style={{ color: INK_SOFT }}>
                    {t('focusGoal.new.customDurationBlurb')}
                  </span>
                </button>
                {isCustomTimeframe && (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={7}
                      max={365}
                      value={timeframe}
                      onChange={(e) => setTimeframe(clampTimeframeDays(Number(e.target.value)))}
                      className="w-24 rounded-xl p-3 text-[13.5px] outline-none"
                      style={{ background: 'var(--neutral-paper)', border: '1px solid var(--neutral-divider)', color: INK }}
                    />
                    <span className="text-[12.5px]" style={{ color: MUTED }}>
                      {t('focusGoal.new.customDurationHelp')}
                    </span>
                  </div>
                )}
              </section>

              <section className="rounded-2xl p-5" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {t('focusGoal.new.startingPoint')}
                </p>
                <p className="text-[13.5px] mt-2" style={{ color: INK_SOFT }}>
                  {baseline != null
                    ? t('focusGoal.new.baselineKnown', { area: goalAreaLabel(t, areaKey), value: baseline })
                    : t('focusGoal.new.baselineUnknown', { area: goalAreaLabel(t, areaKey).toLowerCase() })}
                </p>
              </section>

              <button
                type="button"
                onClick={submit}
                disabled={create.isPending}
                className="w-full rounded-full px-5 py-3 text-[14px] font-semibold disabled:opacity-60"
                style={{ background: FOREST, color: 'hsl(var(--card))' }}
              >
                {create.isPending ? t('focusGoal.new.settingFocus') : t('focusGoal.new.startFocus')}
              </button>
            </>
          )}
        </div>
      </main>

      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
