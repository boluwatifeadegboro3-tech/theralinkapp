import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { dateLanguage } from '@/lib/dateFormat';

interface Turn { question?: string | null; answer?: string | null }

interface Entry {
  id: string;
  mood_int?: number | null;
  stress_int?: number | null;
  reflection_text?: string | null;
  reflection?: string | null;
  feeling_tags?: string[] | null;
  mood_words?: string[] | null;
  opening_question?: string | null;
  opening_answer?: string | null;
  one_sentence?: string | null;
  mode?: string | null;
  created_at: string;
  additional_notes?: { turns?: Turn[] } | null;
  next_steps?: { steps?: Array<{ title?: string; body?: string }> } | null;
}

const SAGE = 'hsl(var(--sage))';
const FOREST = 'hsl(var(--forest))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const SOFT_BORDER = 'hsl(var(--sage) / 0.18)';

function isEvening(e: Entry): boolean {
  const mode = (e.mode || '').toLowerCase();
  return mode === 'evening' || mode === 'evening_ritual' || !!e.feeling_tags?.includes('evening_ritual');
}

function eyebrow(e: Entry, t: TFunction): string {
  const mode = (e.mode || '').toLowerCase();
  if (isEvening(e)) return t('checkinCard.eveningRitual');
  if (mode === 'dump') return t('checkinCard.journal');
  return t('checkinCard.checkIn');
}

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(dateLanguage(), { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');
}

/**
 * The questions asked during the check-in, each with the answer given
 * underneath, then the steps that followed. Nothing else — a check-in reads
 * back exactly as it happened.
 */
export function buildTurns(entry: Entry, t: TFunction): Turn[] {
  const stored = (entry.additional_notes?.turns ?? []).filter(
    (t) => (t?.question || '').trim() || (t?.answer || '').trim(),
  );
  if (stored.length > 0) return stored;
  const fallback: Turn[] = [];
  if (entry.opening_question || entry.opening_answer) {
    fallback.push({ question: entry.opening_question || t('checkinCard.howAreYouDoing'), answer: entry.opening_answer });
  }
  const closing = entry.one_sentence || entry.reflection || entry.reflection_text;
  if (closing) fallback.push({ question: t('checkinCard.inOneSentence'), answer: closing });
  return fallback;
}

/** What a quick check-in actually saved: mood, stress and feeling words. */
export function quickSummary(entry: Entry, t: TFunction): string {
  const parts: string[] = [];
  if (typeof entry.mood_int === 'number') parts.push(t('checkinCard.moodValue', { value: entry.mood_int, defaultValue: 'Mood {{value}}/10' }));
  if (typeof entry.stress_int === 'number') parts.push(t('checkinCard.stressValue', { value: entry.stress_int, defaultValue: 'Stress {{value}}/10' }));
  const words = [...(entry.mood_words ?? []), ...(entry.feeling_tags ?? [])]
    .filter((w) => w && w !== 'evening_ritual')
    .map((w) => w.replace(/_/g, ' '));
  const unique = Array.from(new Set(words)).slice(0, 4);
  if (unique.length) parts.push(unique.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(', '));
  return parts.join(' · ');
}

export function CheckinCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const { t } = useTranslation('dashboard');
  const turns = buildTurns(entry, t).slice(0, 3);
  const allTurns = buildTurns(entry, t);
  const steps = (entry.next_steps?.steps ?? []).map((s) => s?.title).filter((v): v is string => Boolean(v));

  return (
    <button type="button" onClick={onOpen} style={cardStyle}>
      <div style={eyebrowRow}>
        <span style={eyebrowStyle}>{eyebrow(entry, t)}</span>
        <span style={dateStyle}>{fmtTime(entry.created_at)}</span>
      </div>

      {turns.length === 0 ? (
        <p style={answerStyle}>{quickSummary(entry, t) || t('checkinCard.nothingWrittenDown')}</p>
      ) : (
        turns.map((turn, i) => (
          <div key={i} style={{ marginTop: i === 0 ? 4 : 12 }}>
            {turn.question && <p style={questionStyle}>{turn.question}</p>}
            {turn.answer && <p style={answerStyle}>{turn.answer}</p>}
          </div>
        ))
      )}

      {allTurns.length > turns.length && (
        <p style={moreStyle}>{t('checkinCard.moreAnswers', { count: allTurns.length - turns.length })}</p>
      )}

      {steps.length > 0 && (
        <div style={stepsBox}>
          <p style={stepsLabel}>{t('checkinCard.stepsGiven')}</p>
          <ul style={stepsList}>
            {steps.map((s, i) => (
              <li key={i} style={stepItem}>{s}</li>
            ))}
          </ul>
        </div>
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

const stepsBox: CSSProperties = {
  marginTop: 12,
  paddingTop: 10,
  borderTop: `1px solid ${SOFT_BORDER}`,
};

const stepsLabel: CSSProperties = {
  fontSize: 9,
  letterSpacing: '0.18em',
  color: SAGE,
  fontWeight: 700,
  margin: 0,
};

const stepsList: CSSProperties = { margin: '6px 0 0 0', padding: '0 0 0 16px' };

const stepItem: CSSProperties = { fontSize: 12.5, color: INK_SOFT, lineHeight: 1.5 };
