import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useMemoryFacts } from '@/hooks/useMemoryFacts';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { getTimeBand } from '@/lib/todaysFocusAnchor';
import type { TFunction } from 'i18next';
import { useSay } from '@/i18n/plain';

/** Enough to choose from without reading a list. */
const HOW_MANY = 2;

function timePrompts(t: TFunction): Record<string, string[]> {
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

function focusPrompts(t: TFunction): Array<{ test: RegExp; prompt: string }> {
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
 * Somewhere to start for an empty page. Prefers memory-aware starters built from the user's
 * own facts, and falls back to focus-area and time-of-day prompts so the
 * block is always available — including for brand new users on mobile.
 */
export function MemoryJournalPrompts({ onPick, onGuided }: { onPick: (prompt: string) => void; onGuided: () => void }) {
  const say = useSay();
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
      let line: string;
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
      if (out.length >= HOW_MANY) break;
    }

    // Fallbacks so the block never disappears.
    if (out.length < HOW_MANY) {
      const haystack = [...(ids ?? []), ...(customEntries ?? [])].join(' ').toLowerCase();
      for (const { test, prompt } of focusPrompts(t)) {
        if (out.length >= HOW_MANY) break;
        if (test.test(haystack) && !seen.has(prompt)) {
          seen.add(prompt);
          out.push({ label: prompt, full: prompt });
        }
      }
    }
    if (out.length < HOW_MANY) {
      for (const prompt of timePrompts(t)[getTimeBand()] ?? []) {
        if (out.length >= HOW_MANY) break;
        if (seen.has(prompt)) continue;
        seen.add(prompt);
        out.push({ label: prompt, full: prompt });
      }
    }
    return out;
  }, [facts, loading, ids, customEntries, t]);


  const row = 'flex min-h-14 w-full items-center rounded-2xl border border-card-border bg-card px-4 py-3 text-start text-[16px] leading-snug text-foreground transition-colors hover:border-forest/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  return (
    <section aria-labelledby="journal-start" className="mt-6">
      <h2 id="journal-start" className="mb-3 px-1 font-display text-[21px] leading-tight text-foreground">{say('Not sure where to start?')}</h2>
      <ul className="space-y-2.5">
        {prompts.map((p) => <li key={p.full}><button type="button" onClick={() => onPick(p.full)} className={row}>{p.full}</button></li>)}
        <li><button type="button" onClick={onGuided} className={row}>{say('Answer two guided questions')}</button></li>
      </ul>
    </section>
  );
}
