import type { CSSProperties } from 'react';
import { visibleTags } from '@/lib/checkin/tagLabels';

interface Entry {
  id: string;
  mood_int?: number | null;
  stress_int?: number | null;
  reflection_text?: string | null;
  reflection?: string | null;
  feeling_tags?: string[] | null;
  mood_words?: string[] | null;
  body_zones?: string[] | null;
  opening_answer?: string | null;
  one_sentence?: string | null;
  voice_used?: boolean | null;
  time_band?: string | null;
  mode?: string | null;
  created_at: string;
  additional_notes?: { concerns?: Array<{ label?: string; evidence?: string }>; turns?: Array<{ question?: string; answer?: string }> } | null;
  next_steps?: { steps?: Array<{ title?: string }> } | null;
  helped_response?: string | null;
}

const SAGE = 'hsl(var(--sage))';
const FOREST = 'hsl(var(--forest))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const CARD_BG = 'hsl(var(--card))';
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

function isEvening(e: Entry): boolean {
  const mode = (e.mode || '').toLowerCase();
  return mode === 'evening' || mode === 'evening_ritual' || !!e.feeling_tags?.includes('evening_ritual');
}

function eyebrow(e: Entry): string {
  const mode = (e.mode || '').toLowerCase();
  if (isEvening(e)) return 'EVENING RITUAL';
  if (mode === 'reflect') return 'REFLECT';
  if (mode === 'dump') return 'JOURNAL';
  return 'CHECK-IN';
}

function fmtCorner(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');
  return time;
}

const BODY_ZONE_LABELS: Record<string, string> = {
  head: 'Head',
  throat_chest: 'Chest',
  stomach: 'Stomach',
  shoulders: 'Shoulders',
  hands: 'Hands',
  legs: 'Legs',
};

function scoreLabel(label: string, value?: number | null): string | null {
  if (typeof value !== 'number') return null;
  return `${label} ${value}/10`;
}

export function CheckinCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const time = fmtCorner(entry.created_at);
  const evening = isEvening(entry);
  const rawWords = entry.mood_words?.length ? entry.mood_words : entry.feeling_tags;
  const words = visibleTags(rawWords);
  const zones = (entry.body_zones || []).map((zone) => BODY_ZONE_LABELS[zone] || zone.replace(/_/g, ' '));
  const concerns = (entry.additional_notes?.concerns ?? []).map((item) => item.label).filter((value): value is string => Boolean(value));
  const suggested = (entry.next_steps?.steps ?? []).map((item) => item.title).filter((value): value is string => Boolean(value));
  const preview = (entry.reflection || entry.opening_answer || entry.one_sentence || entry.reflection_text || '').trim()
    || (words.length ? words.join(' · ') : '');
  const stats = [scoreLabel('Mood', entry.mood_int), scoreLabel('Stress', entry.stress_int), entry.voice_used ? 'Voice' : null].filter(Boolean) as string[];
  const title = evening ? 'Closing the day' : concerns[0] || words[0] || moodWord(entry.mood_int, entry.stress_int);

  return (
    <button type="button" onClick={onOpen} style={cardStyle}>
      <div style={eyebrowRow}>
        <span style={eyebrowStyle}>{eyebrow(entry)}</span>
        <span style={dateStyle}>{time}</span>
      </div>
      <div style={titleRow}>
        {typeof entry.mood_int === 'number' && (
          <span style={scoreBadge}>{entry.mood_int}<span style={scoreOutOf}>/10</span></span>
        )}
        <h3 style={titleStyle}>{title}</h3>
      </div>
      {stats.length > 0 && <p style={statsStyle}>{stats.join(' · ')}</p>}
      {words && words.length > 0 && (
        <div style={chipRowStyle}>
          {words.slice(0, 4).map((word) => <span key={word} style={chipStyle}>{word}</span>)}
        </div>
      )}
      {zones.length > 0 && <p style={zonesStyle}>Felt in {zones.join(', ')}</p>}
      {preview && <p style={previewStyle}>{preview}</p>}
      {suggested.length > 0 && <p style={zonesStyle}>Suggested · {suggested.slice(0, 2).join(' · ')}</p>}
      {entry.helped_response && <p style={statsStyle}>{entry.helped_response === 'yes' ? 'Helped' : entry.helped_response === 'no' ? 'No different yet' : 'A little helpful'}</p>}
    </button>
  );
}

const cardStyle: CSSProperties = {
  background: '#f7f4ee',
  borderRadius: 14,
  padding: '14px 16px',
  borderLeft: `3px solid ${FOREST}`,
  border: `1px solid ${SOFT_BORDER}`,
  borderLeftWidth: 3,
  borderLeftColor: FOREST,
  borderLeftStyle: 'solid',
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

const titleRow: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const scoreBadge: CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: FOREST,
  background: 'hsl(var(--card))',
  border: `1px solid ${SOFT_BORDER}`,
  borderRadius: 8,
  padding: '2px 7px',
  lineHeight: 1.3,
  flexShrink: 0,
};

const scoreOutOf: CSSProperties = {
  fontSize: 9,
  fontWeight: 500,
  color: MUTED,
};

const titleStyle: CSSProperties = {
  fontFamily: 'inherit',
  fontWeight: 600,
  letterSpacing: '0.01em',
  fontSize: 14,
  lineHeight: 1.3,
  color: FOREST,
  margin: 0,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const statsStyle: CSSProperties = {
  fontSize: 10,
  color: MUTED,
  margin: '6px 0 0 0',
  letterSpacing: '0.02em',
};

const chipRowStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 6,
  marginTop: 10,
};

const chipStyle: CSSProperties = {
  fontSize: 10,
  lineHeight: 1,
  padding: '6px 8px',
  borderRadius: 999,
  background: '#f1ece2',
  color: FOREST,
  border: `1px solid ${SOFT_BORDER}`,
};

const zonesStyle: CSSProperties = {
  fontSize: 11,
  color: SAGE,
  margin: '9px 0 0 0',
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
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};
