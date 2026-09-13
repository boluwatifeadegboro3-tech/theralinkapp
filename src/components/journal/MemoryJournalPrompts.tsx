import { useMemo } from 'react';
import { useMemoryFacts } from '@/hooks/useMemoryFacts';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { getTimeBand } from '@/lib/todaysFocusAnchor';

const ACCENT = 'hsl(var(--sage))';
const MUTED = 'hsl(var(--ink-muted))';

const TIME_PROMPTS: Record<string, string[]> = {
  morning: [
    'What do you want today to feel like?',
    'What is the one thing that would make today easier?',
  ],
  midday: [
    'How has the day landed so far?',
    'What has taken the most out of you today?',
  ],
  evening: [
    'What are you still carrying from today?',
    'What went better than you expected today?',
  ],
  late_night: [
    'What is keeping your mind busy right now?',
    'What can wait until tomorrow?',
  ],
};

const FOCUS_PROMPTS: Array<{ test: RegExp; prompt: string }> = [
  { test: /(anx|panic|worry)/, prompt: 'What is the worry underneath the worry?' },
  { test: /(burn|exhaust|tired|energy)/, prompt: 'Where did your energy actually go today?' },
  { test: /(sleep|switch_off|mind_wont)/, prompt: 'Write down everything your mind is holding onto.' },
  { test: /(low|mood|numb|sad)/, prompt: 'What felt even slightly lighter today?' },
  { test: /(relationship|friend|family|partner|parent)/, prompt: 'Who has been on your mind, and why?' },
  { test: /(work|job|study)/, prompt: 'What part of work is taking the most from you right now?' },
  { test: /(confiden|self)/, prompt: 'What did you handle today that you would not have a year ago?' },
  { test: /(grief|loss)/, prompt: 'What do you want to remember about them today?' },
];

/**
 * Journal prompt chips. Prefers memory-aware starters built from the user's
 * own facts, and falls back to focus-area and time-of-day prompts so the
 * block is always available — including for brand new users on mobile.
 */
export function MemoryJournalPrompts({ onPick }: { onPick: (prompt: string) => void }) {
  const { facts, loading } = useMemoryFacts();
  const { ids, customEntries } = useFocusAreas();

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
        case 'event':   line = `Reflecting on ${f.subject}. what's stayed with you?`; break;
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

    // Fallbacks so the block never disappears.
    if (out.length < 3) {
      const haystack = [...(ids ?? []), ...(customEntries ?? [])].join(' ').toLowerCase();
      for (const { test, prompt } of FOCUS_PROMPTS) {
        if (out.length >= 3) break;
        if (test.test(haystack) && !seen.has(prompt)) {
          seen.add(prompt);
          out.push({ label: prompt, full: prompt });
        }
      }
    }
    if (out.length < 3) {
      for (const prompt of TIME_PROMPTS[getTimeBand()] ?? []) {
        if (out.length >= 3) break;
        if (seen.has(prompt)) continue;
        seen.add(prompt);
        out.push({ label: prompt, full: prompt });
      }
    }
    return out;
  }, [facts, loading, ids, customEntries]);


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
              background: 'hsl(var(--card))',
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
