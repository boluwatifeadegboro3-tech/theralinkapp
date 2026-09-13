import type { CSSProperties } from 'react';

interface Entry {
  id: string;
  title?: string | null;
  reflection_text?: string | null;
  reflection?: string | null;
  one_sentence?: string | null;
  mode?: string | null;
  created_at: string;
}

const FOREST = 'hsl(var(--forest))';
const INK = 'hsl(var(--ink))';
const MUTED = 'hsl(var(--ink-muted))';
const SOFT_BORDER = 'rgba(74,124,106,0.18)';

/** Something written during a tool or a moment — shown as the words themselves. */
export function ReflectionCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const time = new Date(entry.created_at)
    .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    .toLowerCase()
    .replace(' ', '');
  const text = (entry.reflection_text || entry.one_sentence || entry.reflection || '').trim();
  const source = (entry.mode ?? '').toLowerCase() === 'tool_reflection' ? 'FROM A TOOL' : 'REFLECTION';

  return (
    <button type="button" onClick={onOpen} style={cardStyle}>
      <div style={rowStyle}>
        <span style={eyebrowStyle}>{source}</span>
        <span style={dateStyle}>{time}</span>
      </div>
      {entry.title && <p style={titleStyle}>{entry.title}</p>}
      {text && <p style={quoteStyle}>{text}</p>}
    </button>
  );
}

const cardStyle: CSSProperties = {
  background: 'hsl(var(--card))',
  borderRadius: 14,
  padding: '14px 16px 14px 18px',
  border: `1px solid ${SOFT_BORDER}`,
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
  marginBottom: 8,
};

const eyebrowStyle: CSSProperties = {
  fontSize: 9,
  letterSpacing: '0.18em',
  color: MUTED,
  fontWeight: 700,
  textTransform: 'uppercase',
};

const dateStyle: CSSProperties = { fontSize: 10, color: MUTED, flexShrink: 0 };

const titleStyle: CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: FOREST,
  margin: '0 0 4px 0',
};

const quoteStyle: CSSProperties = {
  fontFamily: "'Cormorant Garamond', serif",
  fontSize: 16,
  lineHeight: 1.55,
  color: INK,
  margin: 0,
  paddingLeft: 10,
  borderLeft: `2px solid ${SOFT_BORDER}`,
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};
