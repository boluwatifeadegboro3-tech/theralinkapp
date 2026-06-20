import { useNavigate } from 'react-router-dom';
import { RefreshCw, Sparkles, ChevronRight, Check } from 'lucide-react';
import { useDailyPlan } from '@/hooks/useDailyPlan';

const CREAM = '#f0ede6';
const CREAM_BORDER = '#ddd8ce';
const FOREST = '#2d4a3e';
const FOREST_TINT = 'rgba(45, 74, 62, 0.06)';
const FOREST_TINT_STRONG = 'rgba(45, 74, 62, 0.1)';
const MUTED = '#8a8a7a';
const PEND_BORDER = '#c8c3b8';
const TRACK = 'rgba(45, 74, 62, 0.12)';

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
        <span style={{ fontSize: 13, color: MUTED }}>Building today's plan…</span>
      </div>
    );
  }

  if (!plan) return null;

  const completed = plan.steps.filter((s) => s.done_at).length;
  const total = plan.steps.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const allDone = total > 0 && completed === total;
  const nextIdx = plan.steps.findIndex((s) => !s.done_at);

  return (
    <div
      style={{
        background: CREAM,
        border: `1px solid ${CREAM_BORDER}`,
        borderRadius: 20,
        padding: 20,
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: FOREST_TINT_STRONG,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: FOREST }} />
          </div>
          <div className="min-w-0">
            <p
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: FOREST,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              Today's Focus
            </p>
            <p
              className="font-display italic"
              style={{
                fontSize: 14,
                lineHeight: 1.45,
                color: FOREST,
                marginTop: 4,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {plan.theme_line}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={!canRefresh || refreshing}
          aria-label="Refresh plan"
          title={canRefresh ? "Refresh today's plan" : 'Refresh limit reached for today'}
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: 'none',
            cursor: canRefresh && !refreshing ? 'pointer' : 'not-allowed',
            opacity: canRefresh && !refreshing ? 1 : 0.4,
            flexShrink: 0,
          }}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
            style={{ color: MUTED }}
          />
        </button>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-3 mb-4">
        <div
          style={{
            flex: 1,
            height: 4,
            borderRadius: 999,
            background: TRACK,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: FOREST,
              borderRadius: 999,
              transition: 'width 0.4s ease',
            }}
          />
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color: MUTED, letterSpacing: '0.02em' }}>
          {completed}/{total}
        </span>
      </div>

      {allDone ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '12px 0 6px',
            gap: 8,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: FOREST,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Check className="h-5 w-5" style={{ color: '#fff' }} strokeWidth={2.5} />
          </div>
          <p style={{ fontSize: 14, fontWeight: 600, color: FOREST }}>
            Plan complete for today
          </p>
          <p className="font-display italic" style={{ fontSize: 13, color: MUTED }}>
            You showed up. That's the work.
          </p>
        </div>
      ) : (
        <ul
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            margin: 0,
            padding: 0,
            listStyle: 'none',
          }}
        >
          {plan.steps.map((step, i) => {
            const done = !!step.done_at;
            const isNext = i === nextIdx;
            return (
              <li
                key={`${i}-${step.route}`}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: isNext ? '10px 10px' : '8px 10px',
                  marginLeft: -10,
                  marginRight: -10,
                  borderRadius: 12,
                  background: isNext ? FOREST_TINT : 'transparent',
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleStep(i)}
                  aria-label={done ? 'Mark not done' : 'Mark done'}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: done ? 'none' : `1.5px solid ${PEND_BORDER}`,
                    background: done ? FOREST : 'transparent',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: 1,
                    cursor: 'pointer',
                  }}
                >
                  {done && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path
                        d="M2 5l2.5 2.5L8 3"
                        stroke="#fff"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => !done && navigate(safeRoute(step.route))}
                  disabled={done}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    cursor: done ? 'default' : 'pointer',
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      fontSize: 13,
                      fontWeight: isNext ? 600 : 500,
                      color: done ? MUTED : FOREST,
                      textDecoration: done ? 'line-through' : 'none',
                      lineHeight: 1.35,
                    }}
                  >
                    {step.title}
                  </span>
                  {isNext && step.why && (
                    <span
                      style={{
                        display: 'block',
                        fontSize: 12,
                        color: MUTED,
                        marginTop: 3,
                        lineHeight: 1.4,
                      }}
                    >
                      {step.why}
                    </span>
                  )}
                </button>
                {!done && (
                  <ChevronRight
                    className="h-4 w-4"
                    style={{ color: isNext ? FOREST : MUTED, flexShrink: 0, marginTop: 2 }}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
