import { formatFeelingTag } from '@/lib/checkin/tagLabels';

interface Entry {
  id: string;
  mood_int?: number | null;
  stress_int?: number | null;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
  created_at: string;
}

const INK = '#1e1e18';
const INK_2 = '#3a3830';
const MUTED = '#9e9889';
const BORDER = '#ece9e0';

function moodMeta(m?: number | null) {
  if (m == null) return { emoji: '🙂', label: 'Logged' };
  if (m >= 8) return { emoji: '🌿', label: 'Calm' };
  if (m >= 6) return { emoji: '🌤', label: 'Steady' };
  if (m >= 4) return { emoji: '🌥', label: 'Neutral' };
  if (m >= 2) return { emoji: '🌧', label: 'Low' };
  return { emoji: '🌧', label: 'Heavy' };
}

function timeOfDay(iso: string): string {
  const h = new Date(iso).getHours();
  if (h < 5) return 'Late-night check-in';
  if (h < 12) return 'Morning check-in';
  if (h < 17) return 'Midday check-in';
  if (h < 21) return 'Evening check-in';
  return 'Night check-in';
}

function fmtTime(iso: string): string {
  return new Date(iso)
    .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    .toLowerCase()
    .replace(' ', '');
}

export function CheckinCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const mood = moodMeta(entry.mood_int);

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
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
        <span
          aria-hidden
          style={{
            fontSize: 22,
            lineHeight: 1,
            flexShrink: 0,
            marginTop: 2,
          }}
        >
          {mood.emoji}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 500, color: INK, lineHeight: 1.2, letterSpacing: '-0.005em' }}>
            {mood.label}
          </div>
          <div style={{ fontSize: 11, color: MUTED, marginTop: 3 }}>
            {fmtTime(entry.created_at)} · {timeOfDay(entry.created_at)}
          </div>
        </div>
      </div>

      {entry.reflection_text && (
        <p
          style={{
            fontSize: 13,
            color: INK_2,
            lineHeight: 1.55,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            margin: '0 0 10px 0',
          }}
        >
          {entry.reflection_text}
        </p>
      )}

      {entry.feeling_tags && entry.feeling_tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {entry.feeling_tags.slice(0, 4).map((t) => (
            <span
              key={t}
              style={{
                fontSize: 11,
                fontWeight: 500,
                color: '#5a564e',
                background: '#f4f1ea',
                padding: '3px 9px',
                borderRadius: 999,
              }}
            >
              {formatFeelingTag(t)}
            </span>
          ))}
        </div>
      )}
    </button>
  );
}
