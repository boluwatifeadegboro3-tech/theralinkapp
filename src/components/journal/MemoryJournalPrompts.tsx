import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useMemoryFacts } from '@/hooks/useMemoryFacts';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { getTimeBand } from '@/lib/todaysFocusAnchor';

const ACCENT = 'hsl(var(--sage))';
const MUTED = 'hsl(var(--ink-muted))';

function timePrompts(t: (key: string, opts?: any) => string): Record<string, string[]> {
  return {
    morning: [
      t('memoryJournalPrompts.timePrompts.morning1'),
      t('memoryJournalPrompts.timePrompts.morning2'),
    ],
    midday: [
      t('memoryJournalPrompts.timePrompts.midday1'),
      t('memoryJournalPrompts.timePrompts.midday2'),
    ],
    evening: [
      t('memoryJournalPrompts.timePrompts.evening1'),
      t('memoryJournalPrompts.timePrompts.evening2'),
    ],
    late_night: [
      t('memoryJournalPrompts.timePrompts.lateNight1'),
      t('memoryJournalPrompts.timePrompts.lateNight2'),
    ],
  };
}

function focusPrompts(t: (key: string, opts?: any) => string): Array<{ test: RegExp; prompt: string }> {
  return [
    { test: /(anx|panic|worry)/, prompt: t('memoryJournalPrompts.focusPrompts.anxiety') },
    { test: /(burn|exhaust|tired|energy)/, prompt: t('memoryJournalPrompts.focusPrompts.burnout') },
    { test: /(sleep|switch_off|mind_wont)/, prompt: t('memoryJournalPrompts.focusPrompts.sleep') },
    { test: /(low|mood|numb|sad)/, prompt: t('memoryJournalPrompts.focusPrompts.mood') },
    { test: /(relationship|friend|family|partner|parent)/, prompt: t('memoryJournalPrompts.focusPrompts.relationships') },
    { test: /(work|job|study)/, prompt: t('memoryJournalPrompts.focusPrompts.work') },
    { test: /(confiden|self)/, prompt: t('memoryJournalPrompts.focusPrompts.confidence') },
    { test: /(grief|loss)/, prompt: t('memoryJournalPrompts.focusPrompts.grief') },
  ];
}

/**
 * Journal prompt chips. Prefers memory-aware starters built from the user's
 * own facts, and falls back to focus-area and time-of-day prompts so the
 * block is always available — including for brand new users on mobile.
 */
export function MemoryJournalPrompts({ onPick }: { onPick: (prompt: string) => void }) {
  const { t } = useTranslation('dashboard');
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
        case 'person':  line = t('memoryJournalPrompts.factPrompts.person', { subject: f.subject }); break;
        case 'event':   line = t('memoryJournalPrompts.factPrompts.event', { subject: f.subject }); break;
        case 'worry':   line = t('memoryJournalPrompts.factPrompts.worry', { subject: f.subject }); break;
        case 'win':     line = t('memoryJournalPrompts.factPrompts.win', { subject: f.subject }); break;
        case 'trigger': line = t('memoryJournalPrompts.factPrompts.trigger', { subject: f.subject }); break;
        case 'routine': line = t('memoryJournalPrompts.factPrompts.routine', { subject: f.subject }); break;
        case 'value':   line = t('memoryJournalPrompts.factPrompts.value', { subject: f.subject }); break;
        default:        line = t('memoryJournalPrompts.factPrompts.default', { subject: f.subject });
      }
      if (seen.has(line)) continue;
      seen.add(line);
      out.push({ label: f.subject, full: line });
      if (out.length >= 3) break;
    }

    // Fallbacks so the block never disappears.
    if (out.length < 3) {
      const haystack = [...(ids ?? []), ...(customEntries ?? [])].join(' ').toLowerCase();
      for (const { test, prompt } of focusPrompts(t)) {
        if (out.length >= 3) break;
        if (test.test(haystack) && !seen.has(prompt)) {
          seen.add(prompt);
          out.push({ label: prompt, full: prompt });
        }
      }
    }
    if (out.length < 3) {
      for (const prompt of timePrompts(t)[getTimeBand()] ?? []) {
        if (out.length >= 3) break;
        if (seen.has(prompt)) continue;
        seen.add(prompt);
        out.push({ label: prompt, full: prompt });
      }
    }
    return out;
  }, [facts, loading, ids, customEntries, t]);


  if (prompts.length === 0) return null;

  return (
    <div style={{ marginTop: 14 }}>
      <p style={{ fontSize: 10, color: MUTED, letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0, marginBottom: 6 }}>
        {t('memoryJournalPrompts.theraSuggests')}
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
