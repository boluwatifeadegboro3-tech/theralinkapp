import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const CREAM = 'hsl(var(--cream-deep))';
const SAGE = 'hsl(var(--sage))';
const FOREST = 'hsl(var(--forest))';
const INK_MUTED = 'hsl(var(--ink-muted))';

/**
 * Soft entry point for Reflection Mode on the home screen.
 * Two questions, one short structured reflection.
 */
export function ReflectEntryCard() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate('/reflect')}
      style={{
        width: '100%',
        background: 'hsl(var(--card))',
        border: `1px solid hsl(var(--cream-deep))`,
        borderRadius: 16,
        padding: 20,
        textAlign: 'left',
        cursor: 'pointer',
        boxShadow: '0 2px 12px rgba(30, 58, 47, 0.05)',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          background: CREAM,
          color: SAGE,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "'Cormorant Garamond', serif",
          fontStyle: 'italic',
          fontSize: 22,
          fontWeight: 500,
          flexShrink: 0,
        }}
        aria-hidden="true"
      >
        T
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: 18,
            color: FOREST,
            margin: 0,
            lineHeight: 1.3,
            fontWeight: 500,
          }}
        >
          Take five minutes to reflect
        </p>
        <p
          style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: 12,
            color: INK_MUTED,
            margin: '4px 0 0',
            lineHeight: 1.5,
          }}
        >
          Two short questions, written for you today.
        </p>
      </div>
      <ArrowRight className="h-4 w-4" style={{ color: INK_MUTED }} />
    </button>
  );
}
