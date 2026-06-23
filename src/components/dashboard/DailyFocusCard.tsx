import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useDailyFocus } from '@/hooks/useDailyFocus';
import { useFocusAreas } from '@/hooks/useFocusAreas';

const CREAM = '#f0ede6';
const CREAM_BORDER = '#ddd8ce';
const FOREST = '#2d4a3e';
const INK = '#1e1e18';
const MUTED = '#8a8a7a';

export function DailyFocusCard() {
  const navigate = useNavigate();
  const { focus, categoryLabel, loading } = useDailyFocus();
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

  const isNoRoute = focus.ctaRoute === 'none';


  const handleOpen = () => {
    if (isNoRoute) {
      setAcknowledged(true);
      return;
    }
    const [path, qs] = focus.ctaRoute.split('?');
    const params = new URLSearchParams(qs ?? '');
    if (path === '/journal/new' && !params.has('prompt')) {
      params.set('prompt', focus.prompt);
      params.set('title', `Today's Focus: ${focus.title}`);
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
          Today's Focus · {categoryLabel}
        </span>
      </div>

      <h2
        style={{
          fontSize: 19,
          fontWeight: 600,
          color: INK,
          margin: 0,
          marginBottom: 6,
          letterSpacing: '-0.01em',
          lineHeight: 1.25,
        }}
      >
        {focus.title}
      </h2>
      <p
        style={{
          fontSize: 14.5,
          color: '#4a4a40',
          lineHeight: 1.55,
          margin: 0,
          marginBottom: 16,
        }}
      >
        {focus.prompt}
      </p>

      <button
        type="button"
        onClick={handleOpen}
        disabled={acknowledged}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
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
            {!isNoRoute && <ArrowRight className="h-3.5 w-3.5" />}
          </>
        )}
      </button>

      {noFocusAreas && (
        <button
          type="button"
          onClick={() => navigate('/profile/focus-areas')}
          style={{
            display: 'block',
            marginTop: 12,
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
          Personalised once you set focus areas — tap to tailor this.
        </button>
      )}
    </div>
  );
}
