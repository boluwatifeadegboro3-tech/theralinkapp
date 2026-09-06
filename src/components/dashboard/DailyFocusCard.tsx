import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useDailyFocus } from '@/hooks/useDailyFocus';
import { useFocusAreas } from '@/hooks/useFocusAreas';

const CREAM = 'hsl(var(--cream-deep))';
const CREAM_BORDER = 'hsl(var(--cream-deep))';
const FOREST = 'hsl(var(--forest))';
const INK = 'hsl(var(--ink))';
const MUTED = 'hsl(var(--ink-muted))';

export function DailyFocusCard() {
  const navigate = useNavigate();
  const { focus, loading } = useDailyFocus();
  const { ids, customEntries } = useFocusAreas();
  const [acknowledged, setAcknowledged] = useState(false);
  const noFocusAreas = ids.length === 0 && customEntries.length === 0;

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
        <TheralinkLogo size="sm" />
        <span style={{ fontSize: 13, color: MUTED }}>Finding today's focus…</span>
      </div>
    );
  }

  const hasExtension = !!focus.extension?.trim();
  const isNoRoute = !focus.ctaRoute || focus.ctaRoute === 'none' || !focus.ctaLabel;

  const handleOpen = () => {
    if (isNoRoute) {
      setAcknowledged(true);
      return;
    }
    const [path, qs] = focus.ctaRoute.split('?');
    const params = new URLSearchParams(qs ?? '');
    if (path === '/journal/new' && !params.has('prompt')) {
      params.set('prompt', focus.extension || focus.anchor);
      params.set('title', "Today's focus");
    }
    const query = params.toString();
    navigate(query ? `${path}?${query}` : path);
  };

  return (
    <div
      style={{
        background: CREAM,
        border: `1px solid ${CREAM_BORDER}`,
        borderRadius: 20,
        padding: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'rgba(45,74,62,0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 1px 2px rgba(45,74,62,0.08)',
          }}
        >
          <TheralinkLogo size="sm" className="!h-6" />
        </div>
        <span
          style={{
            fontSize: 11,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: MUTED,
            fontWeight: 600,
          }}
        >
          Today's focus
        </span>
      </div>

      {/* Layer 1. anchor (always present) */}
      <p
        style={{
          fontSize: 17,
          fontWeight: 600,
          color: INK,
          margin: 0,
          letterSpacing: '-0.005em',
          lineHeight: 1.35,
        }}
      >
        {focus.anchor}
      </p>

      {/* Layer 2. adaptive extension (shown when we have signal) */}
      {hasExtension && (
        <p
          style={{
            fontSize: 14.5,
            color: 'hsl(var(--ink-soft))',
            lineHeight: 1.55,
            margin: 0,
            marginTop: 8,
          }}
        >
          {focus.extension}
        </p>
      )}

      {(!isNoRoute || acknowledged) && (
        <button
          type="button"
          onClick={handleOpen}
          disabled={acknowledged}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            marginTop: 16,
            background: acknowledged ? 'rgba(45,74,62,0.12)' : FOREST,
            color: acknowledged ? FOREST : '#fff',
            border: 'none',
            padding: '9px 16px',
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 500,
            cursor: acknowledged ? 'default' : 'pointer',
          }}
        >
          {acknowledged ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Carrying it with you
            </>
          ) : (
            <>
              {focus.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      )}

      {noFocusAreas && !hasExtension && (
        <button
          type="button"
          onClick={() => navigate('/profile/focus-areas')}
          style={{
            display: 'block',
            marginTop: 14,
            fontSize: 11.5,
            color: MUTED,
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            textAlign: 'left',
            textDecoration: 'underline',
            textUnderlineOffset: 3,
          }}
        >
          Personalised once you set focus areas. tap to tailor this.
        </button>
      )}
    </div>
  );
}
