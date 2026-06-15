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

const INK = '#1e1e18';
const INK_2 = '#3a3830';
const MUTED = '#9e9889';
const BORDER = '#ece9e0';

function moodLabel(m?: number | null): { label: string; color: string } | null {
  if (m == null) return null;
  if (m >= 8) return { label: 'Calm', color: '#7a9e8e' };
  if (m >= 6) return { label: 'Steady', color: '#9eb5a8' };
  if (m >= 4) return { label: 'Neutral', color: '#b5ad9c' };
  if (m >= 2) return { label: 'Low', color: '#c4926a' };
  return { label: 'Heavy', color: '#b08a7a' };
}

function deriveTitle(e: Entry): string {
  if (e.title?.trim()) return e.title;
  const text = (e.reflection_text || '').replace(/^Your thoughts:\s*/i, '').trim();
  const first = text.split('\n').find((l) => l.trim()) || '';
  return first.slice(0, 60) || 'Untitled entry';
}

function fmtDateLabel(iso: string): { line1: string; line2: string } {
  const d = new Date(iso);
  const now = new Date();
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  const weekAgo = new Date(today); weekAgo.setDate(today.getDate() - 7);
  const isToday = d >= today;
  const isYesterday = d >= yesterday && d < today;
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');
  if (isToday) return { line1: 'Today', line2: time };
  if (isYesterday) return { line1: 'Yesterday', line2: time };
  if (d >= weekAgo) {
    return {
      line1: d.toLocaleDateString([], { weekday: 'short' }),
      line2: time,
    };
  }
  return {
    line1: d.toLocaleDateString([], { day: 'numeric', month: 'short' }),
    line2: time,
  };
}

export function JournalCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const mood = moodLabel(entry.mood_int);
  const date = fmtDateLabel(entry.created_at);
  const isGuided = (entry.mode || '').toLowerCase() === 'guided';
  const excerpt = (entry.reflection_text || '').replace(/^Your thoughts:\s*/i, '').trim();

  return (
    <button
      type="button"
      onClick={onOpen}
      style={{
        background: '#fff',
        borderRadius: 14,
        padding: '14px 16px',
        border: `1px solid ${BORDER}`,
        cursor: 'pointer',
        textAlign: 'left',
        color: 'inherit',
        display: 'block',
        width: '100%',
        fontFamily: 'inherit',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
        <h3
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontWeight: 600,
            fontSize: 18,
            lineHeight: 1.2,
            color: INK,
            margin: 0,
            letterSpacing: '-0.01em',
            flex: 1,
          }}
        >
          {deriveTitle(entry)}
        </h3>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 10, color: MUTED, fontWeight: 500 }}>{date.line1}</div>
          <div style={{ fontSize: 10, color: MUTED }}>{date.line2}</div>
        </div>
      </div>

      {excerpt && (
        <p
          style={{
            fontSize: 13,
            color: INK_2,
            lineHeight: 1.5,
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            margin: '0 0 10px 0',
          }}
        >
          {excerpt}
        </p>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        {mood ? (
          <span style={tagStyle}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: mood.color, display: 'inline-block' }} />
            {mood.label}
          </span>
        ) : <span />}
        <span style={{ ...tagStyle, background: '#f4f1ea', color: '#5a564e' }}>
          {isGuided ? 'Guided' : 'Free write'}
        </span>
      </div>
    </button>
  );
}

const tagStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  fontSize: 11,
  fontWeight: 500,
  color: '#5a564e',
  background: 'transparent',
  padding: '3px 0',
};
