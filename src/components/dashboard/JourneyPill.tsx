import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useFirstDayChecklist } from '@/hooks/useFirstDayChecklist';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const CREAM = '#f0ede6';
const CREAM_BORDER = '#ddd8ce';
const FOREST = '#2d4a3e';
const MUTED = '#8a8a7a';
const PEND_BORDER = '#c8c3b8';
const PEND_NUM = '#b0aa9e';

/**
 * Minimal pinned progress pill — warm cream + forest, inline expand panel.
 * Visibility: hides after 7 days, on dismissal, or once 5/5 complete.
 */
export function JourneyPill() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { items, completed, total, loading, dismissed, dismiss, journey } =
    useFirstDayChecklist();
  const [expanded, setExpanded] = useState(false);

  if (loading || dismissed) return null;
  if (completed >= total) return null;

  const accountAgeMs = profile?.created_at
    ? Date.now() - new Date(profile.created_at).getTime()
    : 0;
  if (accountAgeMs > WEEK_MS) return null;

  const nextIdx = items.findIndex((i) => !i.done);

  return (
    <>
      <style>{`
        @keyframes journeyPillFadeSlide {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Overlay */}
      {expanded && (
        <div
          onClick={() => setExpanded(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.18)',
            backdropFilter: 'blur(2px)',
            WebkitBackdropFilter: 'blur(2px)',
            zIndex: 40,
          }}
          aria-hidden
        />
      )}

      <div style={{ position: 'relative', zIndex: expanded ? 50 : 'auto' }}>
        {/* Pill row */}
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={`Your first journey: ${completed} of ${total} complete`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              background: CREAM,
              border: `1px solid ${CREAM_BORDER}`,
              borderRadius: 999,
              padding: '6px 12px 6px 6px',
              boxShadow: expanded ? '0 2px 16px rgba(0,0,0,0.08)' : 'none',
              transition: 'box-shadow 0.15s',
              cursor: 'pointer',
            }}
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: FOREST,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <circle cx="6.5" cy="6.5" r="4.2" stroke="#fff" strokeWidth="1.3" />
                <circle cx="6.5" cy="6.5" r="1.4" fill="#fff" />
              </svg>
            </span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 500,
                color: FOREST,
                letterSpacing: '0.01em',
                whiteSpace: 'nowrap',
              }}
            >
              Your first journey
            </span>
            <span
              style={{
                fontSize: 11,
                color: MUTED,
                marginLeft: 4,
                whiteSpace: 'nowrap',
              }}
            >
              {completed}/{total}
            </span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              style={{
                transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s',
                marginLeft: 2,
                flexShrink: 0,
              }}
              aria-hidden
            >
              <path
                d="M3 5l4 4 4-4"
                stroke={MUTED}
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismiss();
            }}
            aria-label="Dismiss journey"
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#aaa',
              background: 'transparent',
              cursor: 'pointer',
            }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 2l6 6M8 2l-6 6" stroke="#aaa" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Expanded panel */}
        {expanded && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              left: 0,
              right: 0,
              maxWidth: 420,
              background: CREAM,
              border: `1px solid ${CREAM_BORDER}`,
              borderRadius: 20,
              padding: 20,
              boxShadow: '0 8px 32px rgba(0,0,0,0.10)',
              animation: 'journeyPillFadeSlide 0.2s ease-out',
              zIndex: 50,
            }}
          >
            <p
              className="font-display italic"
              style={{
                fontSize: 15,
                lineHeight: 1.45,
                color: FOREST,
                marginBottom: 18,
              }}
            >
              Built around {journey.builtAround} — about 10 minutes total.
            </p>

            <ul style={{ display: 'flex', flexDirection: 'column', gap: 14, margin: 0, padding: 0, listStyle: 'none' }}>
              {items.map((item, i) => {
                const isNext = !item.done && i === nextIdx;
                const interactive = isNext;
                const Row: any = interactive ? 'button' : 'div';
                return (
                  <li key={item.key}>
                    <Row
                      {...(interactive
                        ? {
                            type: 'button',
                            onClick: () => {
                              setExpanded(false);
                              navigate(item.to);
                            },
                          }
                        : {})}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        width: '100%',
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        textAlign: 'left',
                        cursor: interactive ? 'pointer' : 'default',
                      }}
                    >
                      <span
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          border: item.done ? 'none' : `1.5px solid ${PEND_BORDER}`,
                          background: item.done ? FOREST : 'transparent',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: 1,
                        }}
                      >
                        {item.done ? (
                          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                            <path
                              d="M2 5l2.5 2.5L8 3"
                              stroke="#fff"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : (
                          <span style={{ fontSize: 10, color: PEND_NUM, fontWeight: 500 }}>{i + 1}</span>
                        )}
                      </span>

                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span
                          style={{
                            display: 'block',
                            fontSize: 13,
                            fontWeight: 500,
                            color: item.done ? MUTED : FOREST,
                            textDecoration: item.done ? 'line-through' : 'none',
                            lineHeight: 1.35,
                          }}
                        >
                          {item.label}
                        </span>
                        {!item.done && (
                          <span
                            style={{
                              display: 'block',
                              fontSize: 12,
                              color: MUTED,
                              marginTop: 2,
                              lineHeight: 1.4,
                            }}
                          >
                            {item.description}
                          </span>
                        )}
                      </span>

                      {isNext && (
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                          style={{ flexShrink: 0, marginTop: 4 }}
                          aria-hidden
                        >
                          <path
                            d="M5 3l4 4-4 4"
                            stroke={FOREST}
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </Row>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </>
  );
}
