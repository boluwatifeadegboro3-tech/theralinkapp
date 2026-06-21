import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useDailyFocus } from '@/hooks/useDailyFocus';

const CREAM = '#f0ede6';
const CREAM_BORDER = '#ddd8ce';
const FOREST = '#2d4a3e';
const INK = '#1e1e18';
const MUTED = '#8a8a7a';

export function DailyFocusCard() {
  const navigate = useNavigate();
  const { focus, categoryLabel, loading } = useDailyFocus();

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
        <span style={{ fontSize: 13, color: MUTED }}>Finding today's focus…</span>
      </div>
    );
  }

  const handleOpen = () => {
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
            width: 28,
            height: 28,
            borderRadius: 8,
            background: 'rgba(45,74,62,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Sparkles className="h-3.5 w-3.5" style={{ color: FOREST }} />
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
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: FOREST,
          color: '#fff',
          border: 'none',
          padding: '9px 16px',
          borderRadius: 999,
          fontSize: 13,
          fontWeight: 500,
          cursor: 'pointer',
        }}
      >
        {focus.ctaLabel}
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
