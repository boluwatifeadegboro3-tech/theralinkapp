import { useMemo } from 'react';
import { useMemoryFacts } from '@/hooks/useMemoryFacts';

const ACCENT = '#4a7c6a';
const MUTED = '#9e9889';

/**
 * Memory-aware journal prompt chips. Picks up to 3 soft, specific writing
 * starters built from the user's own facts. Hidden until there are facts.
 */
export function MemoryJournalPrompts({ onPick }: { onPick: (prompt: string) => void }) {
  const { facts, loading } = useMemoryFacts();

  const prompts = useMemo(() => {
    if (loading) return [] as { label: string; full: string }[];
    const top = facts
      .filter((f) => !f.user_forgotten && f.importance >= 5)
      .slice(0, 6);
    const out: { label: string; full: string }[] = [];
    const seen = new Set<string>();
    for (const f of top) {
      let line = '';
      switch (f.kind) {
        case 'person':  line = `What's the latest with ${f.subject}?`; break;
        case 'event':   line = `Reflecting on ${f.subject} — what's stayed with you?`; break;
        case 'worry':   line = `Is ${f.subject} still on your mind today?`; break;
        case 'win':     line = `${f.subject} mattered. What did it teach you?`; break;
        case 'trigger': line = `${f.subject} has come up before. How did it feel today?`; break;
        case 'routine': line = `How is ${f.subject} feeling lately?`; break;
        case 'value':   line = `Where did ${f.subject} show up this week?`; break;
        default:        line = `Anything new with ${f.subject}?`;
      }
      if (seen.has(line)) continue;
      seen.add(line);
      out.push({ label: f.subject, full: line });
      if (out.length >= 3) break;
    }
    return out;
  }, [facts, loading]);

  if (prompts.length === 0) return null;

  return (
    <div style={{ marginTop: 14 }}>
      <p style={{ fontSize: 10, color: MUTED, letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0, marginBottom: 6 }}>
        Thera suggests
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {prompts.map((p) => (
          <button
            key={p.full}
            type="button"
            onClick={() => onPick(p.full)}
            style={{
              fontSize: 12,
              padding: '6px 10px',
              borderRadius: 999,
              border: `1px solid ${ACCENT}33`,
              background: '#fff',
              color: ACCENT,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {p.full}
          </button>
        ))}
      </div>
    </div>
  );
}
