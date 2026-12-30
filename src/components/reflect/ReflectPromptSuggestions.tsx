import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { useAuth } from '@/lib/auth';
import { useMemoryFacts } from '@/hooks/useMemoryFacts';

type Suggestion = { id: string; text: string };

/**
 * Personalised reflection openers pulled from the user's
 * recent check-in themes + top memory facts. At most two, and only while the page is empty.
 */
export function ReflectPromptSuggestions({ onPick }: { onPick: (prompt: string) => void }) {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const { user } = useAuth();
  const { facts, loading: factsLoading } = useMemoryFacts();
  const [themes, setThemes] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('check_in_themes' as any)
        .select('theme, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(15);
      const seen = new Set<string>();
      const distinct: string[] = [];
      for (const row of (data as any[]) ?? []) {
        const t = String(row.theme || '').trim();
        if (t && !seen.has(t)) { seen.add(t); distinct.push(t); }
        if (distinct.length >= 3) break;
      }
      setThemes(distinct);
    })();
  }, [user]);

  const suggestions = useMemo<Suggestion[]>(() => {
    const out: Suggestion[] = [];
    for (const theme of themes) {
      out.push({ id: `theme:${theme}`, text: t('reflectPromptSuggestions.themePrompt', { theme }) });
      if (out.length >= 1) break;
    }
    if (!factsLoading) {
      const topFact = facts.find(f => !f.user_forgotten && f.importance >= 5 && f.scope === 'active');
      if (topFact) {
        out.push({ id: `fact:${topFact.id}`, text: t('reflectPromptSuggestions.factPrompt', { subject: topFact.subject }) });
      }
    }
    return out.slice(0, 2);
  }, [themes, facts, factsLoading, t]);

  if (suggestions.length === 0) return null;

  return (
    <section aria-labelledby="reflect-start" className="mt-6">
      <h2 id="reflect-start" className="font-display text-xl text-foreground">{say('Not sure where to start?')}</h2>
      <div className="mt-3 space-y-2.5">
        {suggestions.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onPick(`${s.text}\n\n`)}
            className="block min-h-[52px] w-full rounded-2xl border border-border bg-card px-4 py-3 text-start text-base text-foreground hover:bg-muted"
          >
            {s.text}
          </button>
        ))}
      </div>
    </section>
  );
}
