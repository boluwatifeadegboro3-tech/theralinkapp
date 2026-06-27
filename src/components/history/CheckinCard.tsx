import type { CSSProperties } from 'react';

interface Entry {
  id: string;
  mood_int?: number | null;
  stress_int?: number | null;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
  created_at: string;
}

const FOREST = '#2d4a3e';
const INK_SOFT = '#5a5648';
const MUTED = '#9e9889';
const CREAM = '#f4f1ea';
const SOFT_BORDER = '#efeae0';

function checkinTitle(e: Entry): string {
  const m = e.mood_int;
  const s = e.stress_int;
  if (typeof m === 'number' && typeof s === 'number') return `Mood ${m} · stress ${s}`;
  if (typeof m === 'number') return `Mood ${m}/10`;
  if (typeof s === 'number') return `Stress ${s}/10`;
  return 'Check in';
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

export function CheckinCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const date = fmtCorner(entry.created_at);
  const preview = (entry.reflection_text || '').trim()
    || (entry.feeling_tags && entry.feeling_tags.length ? entry.feeling_tags.join(' · ') : '');

  return (
    <button type="button" onClick={onOpen} style={cardStyle}>
      <div style={rowStyle}>
        <h3 style={titleStyle}>{checkinTitle(entry)}</h3>
        <span style={dateStyle}>{date}</span>
      </div>
      {preview && <p style={previewStyle}>{preview}</p>}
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
