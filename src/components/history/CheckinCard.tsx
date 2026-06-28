import type { CSSProperties } from 'react';

interface Entry {
  id: string;
  mood_int?: number | null;
  stress_int?: number | null;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
  mode?: string | null;
  created_at: string;
}

const SAGE = '#4a7c6a';
const FOREST = '#1e3a2f';
const INK_SOFT = '#5a5648';
const MUTED = '#9e9889';
const CARD_BG = '#ffffff';
const SOFT_BORDER = 'rgba(74,124,106,0.18)';

/** Soft mood word from a 1-10 score. Clinical, not cheerful. */
function moodWord(m: number | null | undefined, s: number | null | undefined): string {
  if (typeof m !== 'number') {
    if (typeof s === 'number') {
      if (s >= 8) return 'Activated';
      if (s >= 5) return 'Strained';
      return 'Settled';
    }
    return 'A quiet check in';
  }
  if (m >= 9) return 'Light';
  if (m >= 7) return 'Steady';
  if (m >= 5) return 'Tender';
  if (m >= 3) return 'Heavy';
  return 'Low';
}

function eyebrow(e: Entry): string {
  const mode = (e.mode || '').toLowerCase();
  if (mode === 'evening' || mode === 'evening_ritual') return 'EVENING RITUAL';
  if (mode === 'reflect') return 'REFLECT';
  return 'MOOD CHECK IN';
}

function fmtCorner(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');
  return time;
}

export function CheckinCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const time = fmtCorner(entry.created_at);
  const preview = (entry.reflection_text || '').trim()
    || (entry.feeling_tags && entry.feeling_tags.length ? entry.feeling_tags.join(' · ') : '');

  return (
    <button type="button" onClick={onOpen} style={cardStyle}>
      <div style={eyebrowRow}>
        <span style={eyebrowStyle}>{eyebrow(entry)}</span>
        <span style={dateStyle}>{time}</span>
      </div>
      <h3 style={titleStyle}>{moodWord(entry.mood_int, entry.stress_int)}</h3>
      {preview && <p style={previewStyle}>{preview}</p>}
    </button>
  );
}

const cardStyle: CSSProperties = {
  background: CARD_BG,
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

const eyebrowRow: CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: 12,
  marginBottom: 6,
};

const eyebrowStyle: CSSProperties = {
  fontSize: 9,
  letterSpacing: '0.18em',
  color: 'rgba(45,74,62,0.75)',
  fontWeight: 600,
  textTransform: 'uppercase',
};

const titleStyle: CSSProperties = {
  fontFamily: "'Cormorant Garamond', serif",
  fontStyle: 'italic',
  fontWeight: 500,
  fontSize: 14,
  lineHeight: 1.3,
  color: FOREST,
  margin: 0,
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
  margin: '4px 0 0 0',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};
