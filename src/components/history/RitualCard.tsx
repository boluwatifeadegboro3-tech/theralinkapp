import type { CSSProperties } from 'react';
import { Moon } from 'lucide-react';

interface Entry {
  id: string;
  reflection_text?: string | null;
  reflection?: string | null;
  one_sentence?: string | null;
  mood_int?: number | null;
  created_at: string;
}

const SAGE = 'hsl(var(--sage))';
const FOREST_DEEP = 'hsl(var(--forest-deep))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const SOFT_BORDER = 'rgba(74,124,106,0.18)';

/** An evening ritual reads as the close of a day, not as a check-in. */
export function RitualCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const time = new Date(entry.created_at)
    .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    .toLowerCase()
    .replace(' ', '');
  const text = (entry.reflection_text || entry.one_sentence || entry.reflection || '').trim();

  return (
    <button type="button" onClick={onOpen} style={cardStyle}>
      <div style={rowStyle}>
        <span style={eyebrowStyle}>
          <Moon size={11} style={{ marginRight: 5, verticalAlign: '-1px' }} />
          EVENING RITUAL
        </span>
        <span style={dateStyle}>{time}</span>
      </div>
      <h3 style={titleStyle}>How the day closed</h3>
      {text && <p style={textStyle}>{text}</p>}
    </button>
  );
}

const cardStyle: CSSProperties = {
  background: 'hsl(var(--card))',
  borderRadius: 14,
  padding: '14px 16px',
  border: `1px solid ${SOFT_BORDER}`,
  borderLeft: `3px solid ${SAGE}`,
  cursor: 'pointer',
  textAlign: 'left',
  color: 'inherit',
  display: 'block',
  width: '100%',
  fontFamily: 'inherit',
};

const rowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: 12,
  marginBottom: 6,
};

const eyebrowStyle: CSSProperties = {
  fontSize: 9,
  letterSpacing: '0.18em',
  color: SAGE,
  fontWeight: 700,
  textTransform: 'uppercase',
};

const dateStyle: CSSProperties = { fontSize: 10, color: MUTED, flexShrink: 0 };

const titleStyle: CSSProperties = {
  fontFamily: "'Cormorant Garamond', serif",
  fontStyle: 'italic',
  fontWeight: 500,
  fontSize: 17,
  lineHeight: 1.3,
  color: FOREST_DEEP,
  margin: 0,
};

const textStyle: CSSProperties = {
  fontSize: 12.5,
  color: INK_SOFT,
  lineHeight: 1.6,
  margin: '8px 0 0 0',
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};
