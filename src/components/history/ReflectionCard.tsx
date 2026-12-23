import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { dateLanguage } from '@/lib/dateFormat';

interface Entry {
  id: string;
  title?: string | null;
  reflection_text?: string | null;
  reflection?: string | null;
  mode?: string | null;
  created_at: string;
}

const SAGE = 'hsl(var(--sage))';
const FOREST = 'hsl(var(--forest))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const CARD_BG = 'hsl(var(--card))';
const SOFT_BORDER = 'hsl(var(--sage) / 0.18)';

function eyebrow(e: Entry, t: TFunction): string {
  return e.mode === 'tool_reflection' ? t('journalEntryPage.savedFromTool') : t('journalEntryPage.momentYouChose');
}

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(dateLanguage(), { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');
}

/** A reflection saved from a Toolkit tool or chosen Moment — distinct from a
 * check-in's Q&A transcript or a free-written journal entry, so it reads as
 * its own kind of card rather than being folded into "Check-ins". */
export function ReflectionCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const { t } = useTranslation('dashboard');
  const body = (entry.reflection_text || entry.reflection || '').trim();

  return (
    <button type="button" onClick={onOpen} style={cardStyle}>
      <div style={eyebrowRow}>
        <span style={eyebrowStyle}>{eyebrow(entry, t)}</span>
        <span style={dateStyle}>{fmtTime(entry.created_at)}</span>
      </div>
      <h3 style={titleStyle}>{entry.title?.trim() || t('journalEntryPage.reflectionDefaultTitle')}</h3>
      {body && <p style={previewStyle}>{body}</p>}
    </button>
  );
}

const cardStyle: CSSProperties = {
  background: CARD_BG,
  borderRadius: 14,
  padding: '16px 16px',
  border: `1px solid ${SOFT_BORDER}`,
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

const dateStyle: CSSProperties = { fontSize: 10, color: MUTED, flexShrink: 0 };

const titleStyle: CSSProperties = {
  fontFamily: "var(--font-display)",
  fontStyle: 'italic',
  fontWeight: 500,
  fontSize: 17,
  lineHeight: 1.25,
  color: FOREST,
  margin: 0,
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
