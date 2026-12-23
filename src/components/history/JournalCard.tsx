import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { dateLanguage } from '@/lib/dateFormat';

interface Entry {
  id: string;
  title?: string | null;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
  mood_int?: number | null;
  mode?: string | null;
  created_at: string;
}

const SAGE = 'hsl(var(--sage))';
const FOREST = 'hsl(var(--forest))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const CARD_BG = 'hsl(var(--card))';
const SOFT_BORDER = 'hsl(var(--sage) / 0.18)';

function deriveTitle(e: Entry, t: TFunction): string {
  if (e.title?.trim()) return e.title.trim();
  const text = (e.reflection_text || '').replace(/^Your thoughts:\s*/i, '').trim();
  const first = text.split('\n').find((l) => l.trim()) || '';
  return first.slice(0, 60) || t('journalCard.untitledEntry');
}

function eyebrow(e: Entry, t: TFunction): string {
  if (e.feeling_tags?.includes('unsent_letter')) return t('journalCard.unsentLetter', 'Unsent letter · never sent');
  const m = (e.mode || '').toLowerCase();
  if (m === 'guided') return t('journalCard.guidedJournal');
  if (m === 'reflect') return t('journalCard.reflect');
  return t('journalCard.journal');
}

function fmtCorner(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString(dateLanguage(), { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');
  return time;
}

export function JournalCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const { t } = useTranslation('dashboard');
  const time = fmtCorner(entry.created_at);
  const excerpt = (entry.reflection_text || '').replace(/^Your thoughts:\s*/i, '').trim();

  return (
    <button type="button" onClick={onOpen} style={cardStyle}>
      <div style={eyebrowRow}>
        <span style={eyebrowStyle}>{eyebrow(entry, t)}</span>
        <span style={dateStyle}>{time}</span>
      </div>
      <h3 style={titleStyle}>{deriveTitle(entry, t)}</h3>
      {excerpt && <p style={previewStyle}>{excerpt}</p>}
      {excerpt && (
        <p style={metaStyle}>{t('journalCard.wordCount', { count: excerpt.split(/\s+/).filter(Boolean).length })}</p>
      )}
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
  color: SAGE,
  fontWeight: 700,
  textTransform: 'uppercase',
};

const titleStyle: CSSProperties = {
  fontFamily: "var(--font-display)",
  fontStyle: 'italic',
  fontWeight: 500,
  fontSize: 17,
  lineHeight: 1.25,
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
  fontSize: 12.5,
  color: INK_SOFT,
  lineHeight: 1.6,
  margin: '6px 0 0 0',
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};

const metaStyle: CSSProperties = {
  fontSize: 10,
  color: MUTED,
  margin: '8px 0 0 0',
  letterSpacing: '0.04em',
};
