import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useMemoryFacts } from '@/hooks/useMemoryFacts';

const ACCENT = 'hsl(var(--sage))';
const MUTED = 'hsl(var(--ink-muted))';
const DISMISS_KEY = 'theralink:reflect-suggestions-dismissed';

type Suggestion = { id: string; text: string };

/**
 * Personalised, dismissible reflection openers pulled from the user's
 * recent check-in themes + top memory facts. Max 3. Hidden if empty.
 */
export function ReflectPromptSuggestions({ onPick }: { onPick: (prompt: string) => void }) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { facts, loading: factsLoading } = useMemoryFacts();
  const [themes, setThemes] = useState<string[]>([]);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch { return false; }
  });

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
      if (out.length >= 2) break;
    }
    if (!factsLoading) {
      const topFact = facts.find(f => !f.user_forgotten && f.importance >= 5 && f.scope === 'active');
      if (topFact) {
        out.push({ id: `fact:${topFact.id}`, text: t('reflectPromptSuggestions.factPrompt', { subject: topFact.subject }) });
      }
    }
    return out.slice(0, 3);
  }, [themes, facts, factsLoading, t]);

  if (dismissed || suggestions.length === 0) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch {}
  };

  return (
    <div style={{ marginTop: 16, marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <p style={{ fontSize: 10, color: MUTED, letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
          {t('reflectPromptSuggestions.theraSuggests')}
        </p>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={t('reflectPromptSuggestions.dismissAria')}
          style={{ background: 'none', border: 'none', color: MUTED, fontSize: 11, cursor: 'pointer', padding: 4 }}
        >
          {t('reflectPromptSuggestions.hide')}
        </button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {suggestions.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onPick(s.text)}
            style={{
              fontSize: 12,
              padding: '6px 10px',
              borderRadius: 999,
              border: `1px solid ${ACCENT}33`,
              background: 'hsl(var(--card))',
              color: ACCENT,
              cursor: 'pointer',
              fontFamily: 'inherit',
              textAlign: 'left',
            }}
          >
            {s.text}
          </button>
        ))}
      </div>
    </div>
  );
}
