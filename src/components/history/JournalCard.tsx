import type { CSSProperties } from 'react';

interface Entry {
  id: string;
  title?: string | null;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
  mood_int?: number | null;
  mode?: string | null;
  created_at: string;
}

const FOREST = '#2d4a3e';
const INK_SOFT = '#5a5648';
const MUTED = '#9e9889';
const CREAM = '#f4f1ea';
const SOFT_BORDER = '#efeae0';

function deriveTitle(e: Entry): string {
  if (e.title?.trim()) return e.title.trim();
  const text = (e.reflection_text || '').replace(/^Your thoughts:\s*/i, '').trim();
  const first = text.split('\n').find((l) => l.trim()) || '';
  return first.slice(0, 60) || 'Untitled entry';
}

function fmtCorner(iso: string): string {
  const d = new Date(iso);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  const dStart = new Date(d); dStart.setHours(0, 0, 0, 0);
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');
  if (dStart.getTime() === today.getTime()) return `Today · ${time}`;
  if (dStart.getTime() === yesterday.getTime()) return `Yesterday · ${time}`;
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

export function JournalCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const date = fmtCorner(entry.created_at);
  const excerpt = (entry.reflection_text || '').replace(/^Your thoughts:\s*/i, '').trim();

  return (
    <button type="button" onClick={onOpen} style={cardStyle}>
      <div style={rowStyle}>
        <h3 style={titleStyle}>{deriveTitle(entry)}</h3>
        <span style={dateStyle}>{date}</span>
      </div>
      {excerpt && <p style={previewStyle}>{excerpt}</p>}
    </button>
  );
}

const cardStyle: CSSProperties = {
  background: CREAM,
  borderRadius: 14,
  padding: '16px 16px',
  border: `1px solid ${SOFT_BORDER}`,
  boxShadow: 'none',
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
};

const titleStyle: CSSProperties = {
  fontFamily: "'Cormorant Garamond', serif",
  fontStyle: 'italic',
  fontWeight: 500,
  fontSize: 14,
  lineHeight: 1.3,
  color: FOREST,
  margin: 0,
  flex: 1,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const dateStyle: CSSProperties = {
  fontSize: 10,
  color: MUTED,
  flexShrink: 0,
};

const previewStyle: CSSProperties = {
  fontSize: 12,
  color: INK_SOFT,
  lineHeight: 1.55,
  margin: '6px 0 0 0',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};
