import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ChevronRight, Check, Heart, ArrowRight, LifeBuoy } from 'lucide-react';
import { useDailyPlan, type DailyPlanPhase, type DailyPlanStep } from '@/hooks/useDailyPlan';

const CREAM = 'hsl(var(--cream-deep))';
const CREAM_BORDER = 'hsl(var(--cream-deep))';
const FOREST = 'hsl(var(--forest))';
const FOREST_TINT = 'rgba(45, 74, 62, 0.06)';
const FOREST_TINT_STRONG = 'rgba(45, 74, 62, 0.1)';
const MUTED = 'hsl(var(--ink-muted))';
const PEND_BORDER = 'hsl(var(--cream-deep))';
const TRACK = 'rgba(45, 74, 62, 0.12)';

const PHASE_LABEL: Record<DailyPlanPhase, string> = {
  morning: 'Morning',
  midday: 'Midday',
  evening: 'Evening',
};

const REFLECT_PROMPTS = [
  'What feels different now?',
  'What helped most today?',
  'What are you taking with you?',
];

function safeRoute(route: string): string {
  if (!route) return '/dashboard';
  // Preserve query string so ?autostart=… & ?prompt=… reach the page
  const [path, qs] = route.split('?');
  let mapped = path;
  if (path.startsWith('/companions')) mapped = '/library';
  else if (path === '/journal') mapped = '/journal/new';
  else if (path === '/moments/far-away') mapped = '/moments/faraway';
  return qs ? `${mapped}?${qs}` : mapped;
}

function stepDisplay(s: DailyPlanStep) {
  const label = s.label || s.title || 'Open';
  const emoji = s.emoji || '✨';
  const minutes = typeof s.minutes === 'number' ? s.minutes : null;
  return { label, emoji, minutes };
}

function CardShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        background: CREAM,
        border: `1px solid ${CREAM_BORDER}`,
        borderRadius: 20,
        padding: 20,
      }}
    >
      {children}
    </div>
  );
}

export function TodaysPlanCard() {
  const navigate = useNavigate();
  const {
    plan,
    loading,
    mode,
    phase,
    support,
    dismissSupport,
    saveReflection,
  } = useDailyPlan();

  const [reflectionDraft, setReflectionDraft] = useState('');
  const [reflectionSent, setReflectionSent] = useState(false);

  const prompt = useMemo(() => {
    if (!plan) return REFLECT_PROMPTS[0];
    let hash = 0;
    for (const ch of plan.id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return REFLECT_PROMPTS[hash % REFLECT_PROMPTS.length];
  }, [plan?.id]);

  if (loading) {
    return (
      <div
        style={{
          background: CREAM,
          border: `1px solid ${CREAM_BORDER}`,
          borderRadius: 20,
          padding: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Sparkles className="h-4 w-4 animate-pulse" style={{ color: FOREST }} />
        <span style={{ fontSize: 13, color: MUTED }}>Building today's focus…</span>
      </div>
    );
  }

  if (!plan) return null;

  // ─── State 1: Right Now Support ─────────────────────────────────
  if (mode === 'support' && support) {
    return (
      <CardShell>
        <div className="flex items-start gap-2.5 mb-3">
          <div
            style={{
              width: 28, height: 28, borderRadius: 8,
              background: FOREST_TINT_STRONG,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <LifeBuoy className="h-3.5 w-3.5" style={{ color: FOREST }} />
          </div>
          <div className="min-w-0">
            <p style={{ fontSize: 11, fontWeight: 600, color: FOREST, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Right now
            </p>
            <p style={{ fontSize: 14, lineHeight: 1.45, color: FOREST, marginTop: 4 }}>
              {support.message}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(safeRoute(support.primaryRoute))}
          className="w-full"
          style={{
            background: FOREST, color: 'hsl(var(--cream))', border: 'none',
            borderRadius: 12, padding: '12px 14px',
            fontSize: 14, fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            gap: 8, cursor: 'pointer',
          }}
        >
          {support.primaryLabel}
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={dismissSupport}
          style={{
            marginTop: 10, width: '100%',
            background: 'transparent', border: 'none',
            color: MUTED, fontSize: 12, cursor: 'pointer', padding: 4,
          }}
        >
          I'm okay. show today's focus
        </button>
      </CardShell>
    );
  }

  // ─── State 3: Reflective close ──────────────────────────────────
  if (mode === 'close') {
    const alreadyAnswered = !!plan.reflection_at;

    return (
      <CardShell>
        <div className="flex items-start gap-2.5 mb-3">
          <div
            style={{
              width: 28, height: 28, borderRadius: 8,
              background: FOREST_TINT_STRONG,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Heart className="h-3.5 w-3.5" style={{ color: FOREST }} />
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 600, color: FOREST, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Today's focus · done
            </p>
            <p style={{ fontSize: 14, lineHeight: 1.45, color: FOREST, marginTop: 4 }}>
              You showed up for all three. That's the work.
            </p>
          </div>
        </div>

        {alreadyAnswered || reflectionSent ? (
          <div style={{ borderRadius: 12, background: FOREST_TINT, padding: 12, fontSize: 13, color: FOREST, lineHeight: 1.5 }}>
            {plan.reflection_text ? (
              <>
                <span style={{ color: MUTED, fontSize: 11, display: 'block', marginBottom: 4 }}>
                  {prompt}
                </span>
                "{plan.reflection_text}"
              </>
            ) : (
              <span style={{ color: MUTED }}>Saved. See you tomorrow.</span>
            )}
          </div>
        ) : (
          <>
            <p style={{ fontSize: 13, color: FOREST, marginBottom: 8 }}>{prompt}</p>
            <input
              type="text"
              maxLength={200}
              value={reflectionDraft}
              onChange={(e) => setReflectionDraft(e.target.value)}
              placeholder="One line is enough…"
              style={{
                width: '100%', background: 'hsl(var(--card))',
                border: `1px solid ${PEND_BORDER}`, borderRadius: 10,
                padding: '10px 12px', fontSize: 13, color: FOREST, outline: 'none',
              }}
            />
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={async () => { await saveReflection(reflectionDraft); setReflectionSent(true); }}
                disabled={!reflectionDraft.trim()}
                style={{
                  background: FOREST, color: 'hsl(var(--cream))', border: 'none',
                  borderRadius: 10, padding: '8px 14px',
                  fontSize: 13, fontWeight: 600,
                  cursor: reflectionDraft.trim() ? 'pointer' : 'not-allowed',
                  opacity: reflectionDraft.trim() ? 1 : 0.5,
                }}
              >
                Save
              </button>
              <button
                type="button"
                onClick={async () => { await saveReflection(''); setReflectionSent(true); }}
                style={{
                  background: 'transparent', border: 'none',
                  color: MUTED, fontSize: 13, cursor: 'pointer', padding: '8px 4px',
                }}
              >
                Skip
              </button>
            </div>
          </>
        )}
      </CardShell>
    );
  }

  // ─── State 2: Smart 3-step arc (default) ────────────────────────
  const steps = plan.steps;
  const completed = steps.filter((s) => s.done_at).length;
  const total = steps.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const phaseOrder: DailyPlanPhase[] = ['morning', 'midday', 'evening'];
  const stepForPhase = (p: DailyPlanPhase) => steps.find((s) => s.phase === p);
  const todayPhaseStep = stepForPhase(phase);
  let activeIdx = -1;
  if (todayPhaseStep && !todayPhaseStep.done_at) {
    activeIdx = steps.indexOf(todayPhaseStep);
  } else {
    activeIdx = steps.findIndex((s) => !s.done_at);
  }
  if (activeIdx < 0) activeIdx = steps.length - 1;
  const activeStep: DailyPlanStep | undefined = steps[activeIdx];
  const activeDisplay = activeStep ? stepDisplay(activeStep) : null;

  return (
    <CardShell>
      {/* Header */}
      <div className="flex items-start gap-2.5 mb-3">
        <div
          style={{
            width: 28, height: 28, borderRadius: 8,
            background: FOREST_TINT_STRONG,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Sparkles className="h-3.5 w-3.5" style={{ color: FOREST }} />
        </div>
        <div className="min-w-0 flex-1">
          <p style={{ fontSize: 11, fontWeight: 600, color: FOREST, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Today's Focus{plan.journey_title ? ` · ${plan.journey_title}` : ''}
          </p>
          <p
            style={{
              fontSize: 14, lineHeight: 1.45, color: FOREST, marginTop: 4,
              display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
            }}
          >
            {plan.theme_line}
          </p>
          {steps.length === 3 && (
            <p style={{ fontSize: 11, color: MUTED, marginTop: 6, letterSpacing: '0.01em' }}>
              {steps.map((s) => s.label).join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-3 mb-4">
        <div style={{ flex: 1, height: 4, borderRadius: 999, background: TRACK, overflow: 'hidden' }}>
          <div
            style={{
              width: `${pct}%`, height: '100%',
              background: FOREST, borderRadius: 999,
              transition: 'width 0.4s ease',
            }}
          />
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color: MUTED, letterSpacing: '0.02em' }}>
          {completed}/{total}
        </span>
      </div>

      {/* Phase rail */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 14 }}>
        {phaseOrder.map((p) => {
          const s = stepForPhase(p);
          const done = !!s?.done_at;
          const isActive = s && steps.indexOf(s) === activeIdx;
          return (
            <div
              key={p}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                padding: '6px 4px', borderRadius: 10,
                background: isActive ? FOREST_TINT : 'transparent',
              }}
            >
              <div
                style={{
                  width: 18, height: 18, borderRadius: '50%',
                  background: done ? FOREST : isActive ? '#fff' : 'transparent',
                  border: done ? 'none' : `1.5px solid ${isActive ? FOREST : PEND_BORDER}`,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {done && (
                  <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5l2.5 2.5L8 3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span
                style={{
                  fontSize: 10, fontWeight: isActive ? 700 : 500,
                  color: isActive ? FOREST : MUTED,
                  letterSpacing: '0.04em', textTransform: 'uppercase',
                }}
              >
                {PHASE_LABEL[p]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Active step card */}
      {activeStep && activeDisplay && (
        <button
          type="button"
          onClick={() => navigate(safeRoute(activeStep.route))}
          style={{
            width: '100%', textAlign: 'left',
            background: 'hsl(var(--card))', border: `1px solid ${PEND_BORDER}`,
            borderRadius: 14, padding: 14,
            display: 'flex', alignItems: 'flex-start', gap: 12, cursor: 'pointer',
          }}
        >
          <span aria-hidden style={{ fontSize: 22, lineHeight: 1, marginTop: 2 }}>
            {activeDisplay.emoji}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 11, color: MUTED, marginBottom: 2, letterSpacing: '0.04em', textTransform: 'uppercase', fontWeight: 600 }}>
              {activeStep.phase ? PHASE_LABEL[activeStep.phase] : 'Next'} · Up next
            </p>
            <div className="flex items-center gap-2" style={{ flexWrap: 'wrap' }}>
              <p style={{ fontSize: 15, fontWeight: 600, color: FOREST, lineHeight: 1.3, margin: 0 }}>
                {activeDisplay.label}
              </p>
              {activeDisplay.minutes != null && (
                <span style={{
                  fontSize: 11, fontWeight: 600, color: FOREST,
                  background: FOREST_TINT, padding: '2px 8px', borderRadius: 999,
                }}>
                  {activeDisplay.minutes} min
                </span>
              )}
            </div>
            {activeStep.why && (
              <p style={{ fontSize: 12, color: MUTED, marginTop: 6, lineHeight: 1.4 }}>
                {activeStep.why}
              </p>
            )}
          </div>
          <ChevronRight className="h-4 w-4" style={{ color: FOREST, flexShrink: 0, marginTop: 4 }} />
        </button>
      )}

      {/* Other phases as compact tappable rows */}
      <ul style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {steps.map((s, i) => {
          if (i === activeIdx) return null;
          const done = !!s.done_at;
          const d = stepDisplay(s);
          return (
            <li key={`${i}-${s.route}`}>
              <button
                type="button"
                onClick={() => !done && navigate(safeRoute(s.route))}
                disabled={done}
                style={{
                  width: '100%', background: 'transparent', border: 'none',
                  padding: '10px 4px', display: 'flex', alignItems: 'center', gap: 10,
                  cursor: done ? 'default' : 'pointer', textAlign: 'left',
                }}
              >
                <div
                  style={{
                    width: 22, height: 22, borderRadius: '50%',
                    border: done ? 'none' : `1.5px solid ${PEND_BORDER}`,
                    background: done ? FOREST : 'transparent',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    fontSize: 13,
                  }}
                >
                  {done ? <Check className="h-3 w-3" style={{ color: 'hsl(var(--cream))' }} strokeWidth={3} /> : <span aria-hidden>{d.emoji}</span>}
                </div>
                <span
                  style={{
                    flex: 1, minWidth: 0, fontSize: 13,
                    color: done ? MUTED : FOREST, fontWeight: 500,
                    textDecoration: done ? 'line-through' : 'none',
                  }}
                >
                  {s.phase ? `${PHASE_LABEL[s.phase]} · ` : ''}{d.label}
                </span>
                {d.minutes != null && !done && (
                  <span style={{ fontSize: 11, color: MUTED, fontWeight: 500, flexShrink: 0 }}>
                    {d.minutes} min
                  </span>
                )}
                {!done && <ChevronRight className="h-4 w-4" style={{ color: MUTED, flexShrink: 0 }} />}
              </button>
            </li>
          );
        })}
      </ul>
    </CardShell>
  );
}
