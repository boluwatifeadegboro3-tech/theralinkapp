import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Sparkles } from 'lucide-react';
import { useDailyPlan } from '@/hooks/useDailyPlan';

const CREAM = '#f0ede6';
const CREAM_BORDER = '#ddd8ce';
const FOREST = '#2d4a3e';
const MUTED = '#8a8a7a';
const PEND_BORDER = '#c8c3b8';

// Remap any stale/invalid routes from older cached AI plans to real app routes.
function safeRoute(route: string): string {
  if (!route) return '/dashboard';
  if (route.startsWith('/companions')) return '/thera';
  if (route.startsWith('/journal?')) return '/journal/new';
  if (route === '/moments/far-away') return '/moments/faraway';
  return route;
}

export function TodaysPlanCard() {
  const navigate = useNavigate();
  const { plan, loading, refreshing, toggleStep, refresh, canRefresh } = useDailyPlan();
  const [expanded, setExpanded] = useState(false);

  if (loading) {
    return (
      <div
        style={{
          background: CREAM,
          border: `1px solid ${CREAM_BORDER}`,
          borderRadius: 16,
          padding: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Sparkles className="h-4 w-4 animate-pulse" style={{ color: FOREST }} />
        <span style={{ fontSize: 13, color: MUTED }}>Building today's plan…</span>
      </div>
    );
  }

  if (!plan) return null;

  const completed = plan.steps.filter((s) => s.done_at).length;
  const total = plan.steps.length;

  return (
    <div
      style={{
        background: CREAM,
        border: `1px solid ${CREAM_BORDER}`,
        borderRadius: 20,
        padding: 18,
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-2 min-w-0">
          <Sparkles className="h-4 w-4 mt-0.5 shrink-0" style={{ color: FOREST }} />
          <div className="min-w-0">
            <p style={{ fontSize: 11, fontWeight: 600, color: FOREST, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Today's plan · {completed}/{total}
            </p>
            <p className="font-display italic" style={{ fontSize: 14, lineHeight: 1.45, color: FOREST, marginTop: 4 }}>
              {plan.theme_line}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={refresh}
            disabled={!canRefresh || refreshing}
            aria-label="Refresh plan"
            title={canRefresh ? 'Refresh today\'s plan' : 'Refresh limit reached for today'}
            style={{
              width: 28, height: 28, borderRadius: '50%',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none',
              cursor: canRefresh && !refreshing ? 'pointer' : 'not-allowed',
              opacity: canRefresh && !refreshing ? 1 : 0.4,
            }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} style={{ color: MUTED }} />
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Collapse' : 'Expand'}
            style={{
              width: 28, height: 28, borderRadius: '50%',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none', cursor: 'pointer',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
              style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
              <path d="M3 5l4 4 4-4" stroke={MUTED} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {expanded && (
        <ul style={{ display: 'flex', flexDirection: 'column', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
          {plan.steps.map((step, i) => {
            const done = !!step.done_at;
            return (
              <li key={`${i}-${step.route}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => toggleStep(i)}
                  aria-label={done ? 'Mark not done' : 'Mark done'}
                  style={{
                    width: 20, height: 20, borderRadius: '50%',
                    border: done ? 'none' : `1.5px solid ${PEND_BORDER}`,
                    background: done ? FOREST : 'transparent',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, marginTop: 1, cursor: 'pointer',
                  }}
                >
                  {done && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5l2.5 2.5L8 3" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(safeRoute(step.route))}
                  style={{
                    flex: 1, minWidth: 0, textAlign: 'left',
                    background: 'transparent', border: 'none', padding: 0, cursor: 'pointer',
                  }}
                >
                  <span style={{
                    display: 'block', fontSize: 13, fontWeight: 500,
                    color: done ? MUTED : FOREST,
                    textDecoration: done ? 'line-through' : 'none',
                    lineHeight: 1.35,
                  }}>
                    {step.title}
                  </span>
                  {!done && step.why && (
                    <span style={{ display: 'block', fontSize: 12, color: MUTED, marginTop: 2, lineHeight: 1.4 }}>
                      {step.why}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
