import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { dateLanguage } from '@/lib/dateFormat';

interface Entry {
  id: string;
  moment_type?: string | null;
  trigger_text?: string | null;
  free_text?: string | null;
  reflection_text?: string | null;
  helped_response?: string | null;
  created_at: string;
}

const SAGE = 'hsl(var(--sage))';
const FOREST = 'hsl(var(--forest))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const SOFT_BORDER = 'hsl(var(--sage) / 0.18)';

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(dateLanguage(), { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');
}

/**
 * A Moment entry (THERALINK_MOMENTS_IMPLEMENTATION_PLAN.md Section 5) — the
 * moment's own label, what was written on its screen if anything, the
 * trigger if one was given, and whether it helped. Reads back as itself,
 * not folded into the generic check-in card.
 */
export function MomentCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const { t } = useTranslation(['dashboard', 'moments']);
  // moment_type is null for a reflection started from a Toolkit exercise
  // rather than one of the 13 Moment flows (Phase 3, Priority 5) -- it still
  // reads as a Moment entry, just without a specific flow label.
  const label = entry.moment_type
    ? t(`moments:labels.${entry.moment_type}`, { defaultValue: entry.moment_type.replace(/_/g, ' ') })
    : null;

  return (
    <button type="button" onClick={onOpen} style={cardStyle}>
      <div style={eyebrowRow}>
        <span style={eyebrowStyle}>
          {t('dashboard:checkinCard.moment', { defaultValue: 'Moment' })}
          {label ? ` · ${label}` : ''}
        </span>
        <span style={dateStyle}>{fmtTime(entry.created_at)}</span>
      </div>

      {entry.trigger_text?.trim() && (
        <div style={{ marginTop: 4 }}>
          <p style={questionStyle}>{t('dashboard:checkinCard.momentTrigger', { defaultValue: 'What might have triggered this' })}</p>
          <p style={answerStyle}>{entry.trigger_text.trim()}</p>
        </div>
      )}

      {(entry.free_text?.trim() || entry.reflection_text?.trim()) ? (
        <p style={{ ...answerStyle, marginTop: entry.trigger_text?.trim() ? 12 : 4 }}>{(entry.free_text?.trim() || entry.reflection_text?.trim())}</p>
      ) : !entry.trigger_text?.trim() ? (
        <p style={answerStyle}>{t('dashboard:checkinCard.nothingWrittenDown')}</p>
      ) : null}

      {entry.helped_response && (
        <p style={moreStyle}>
          {t(`dashboard:checkinCard.momentHelped.${entry.helped_response}`, { defaultValue: entry.helped_response })}
        </p>
      )}
    </button>
  );
}

const cardStyle: CSSProperties = {
  background: '#f7f4ee',
  borderRadius: 14,
  padding: '14px 16px',
  border: `1px solid ${SOFT_BORDER}`,
  borderLeftWidth: 3,
  borderLeftColor: FOREST,
  borderLeftStyle: 'solid',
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

const questionStyle: CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: FOREST,
  margin: 0,
  lineHeight: 1.4,
};

const answerStyle: CSSProperties = {
  fontSize: 13,
  color: INK_SOFT,
  lineHeight: 1.55,
  margin: '3px 0 0 0',
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};

const moreStyle: CSSProperties = { fontSize: 11, color: MUTED, margin: '10px 0 0 0' };
