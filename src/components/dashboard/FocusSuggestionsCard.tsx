import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { useFocusLens } from '@/hooks/useFocusLens';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { supabase } from '@/integrations/supabase/client';
import { LIFE_EXPERIENCE_GROUPS, normaliseLifeExperiences, type UserLifeExperience } from '@/lib/lifeExperiences';

const DISMISS_KEY = 'focus_suggest_dismissed_until';

interface Suggestion {
  id: string;
  label: string;
  reason: string;
}

/**
 * Shown only when the user has no Focus Areas. Suggests likely items from
 * onboarding + check-ins. Nothing writes without explicit confirmation.
 */
export function FocusSuggestionsCard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { hasAny, loading } = useFocusLens();
  const { refresh } = useFocusAreas();

  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const idToGroup = useMemo(() => {
    const m: Record<string, string> = {};
    LIFE_EXPERIENCE_GROUPS.forEach((g) =>
      g.items.forEach((i) => { m[i.id] = g.id; }),
    );
    return m;
  }, []);

  // Honour 7-day dismiss
  useEffect(() => {
    try {
      const until = Number(localStorage.getItem(DISMISS_KEY) || '0');
      if (until && Date.now() < until) setDismissed(true);
    } catch { /* noop */ }
  }, []);

  // Fetch suggestions when there's no lens yet
  useEffect(() => {
    if (loading || hasAny || dismissed || !user) return;
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke('suggest-focus-areas', {
          body: {},
        });
        if (cancelled) return;
        if (error || !data?.suggestions) { setSuggestions([]); return; }
        setSuggestions((data.suggestions as Suggestion[]).slice(0, 5));
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    })();
    return () => { cancelled = true; };
  }, [loading, hasAny, dismissed, user]);

  if (loading || hasAny || dismissed) return null;
  if (suggestions === null) return null; // still fetching
  if (suggestions.length === 0) return null;

  const toggle = (id: string) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleConfirm = async () => {
    if (!user || picked.size === 0) return;
    setSubmitting(true);
    // Group picked ids by parent group
    const grouped = new Map<string, string[]>();
    picked.forEach((id) => {
      const g = idToGroup[id];
      if (!g) return;
      if (!grouped.has(g)) grouped.set(g, []);
      grouped.get(g)!.push(id);
    });
    const payload: UserLifeExperience[] = Array.from(grouped.entries()).map(
      ([group, items]) => ({ group: group as any, items }),
    );
    // Re-normalise to ensure shape matches existing reads
    const safe = normaliseLifeExperiences(payload);
    await supabase
      .from('profiles')
      .update({
        life_experiences: safe as any,
        focus_areas_updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);
    await refresh();
    setSubmitting(false);
  };

  const handleNone = () => {
    try {
      localStorage.setItem(
        DISMISS_KEY,
        String(Date.now() + 7 * 24 * 60 * 60 * 1000),
      );
    } catch { /* noop */ }
    setDismissed(true);
  };

  return (
    <div className="px-5 md:px-8 mt-4 max-w-xl mx-auto md:mx-0">
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 md:p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-background/70 border border-primary/20 flex items-center justify-center shrink-0">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">
              A few things you might be carrying
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
              Tap any that fit. The app will reshape around them. You can edit or clear anytime.
            </p>
          </div>
        </div>

        <ul className="space-y-2 mb-3">
          {suggestions.map((s) => {
            const on = picked.has(s.id);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => toggle(s.id)}
                  className={`w-full text-left rounded-xl border px-3 py-2.5 transition-colors flex items-start gap-2.5 ${
                    on
                      ? 'border-primary bg-primary/10'
                      : 'border-border/50 bg-background/60 hover:border-primary/40'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      on ? 'bg-primary border-primary' : 'border-border'
                    }`}
                  >
                    {on && <Check className="h-3 w-3 text-primary-foreground" />}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm text-foreground leading-snug">
                      {s.label}
                    </span>
                    <span className="block text-[11px] text-muted-foreground mt-0.5">
                      {s.reason}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={handleConfirm}
            disabled={picked.size === 0 || submitting}
          >
            {submitting ? 'Saving…' : `Confirm${picked.size ? ` (${picked.size})` : ''}`}
          </Button>
          <Button size="sm" variant="ghost" onClick={handleNone}>
            None of these
          </Button>
          <Button size="sm" variant="ghost" onClick={() => navigate('/profile/focus-areas')}>
            Pick my own
          </Button>
        </div>
      </div>
    </div>
  );
}
