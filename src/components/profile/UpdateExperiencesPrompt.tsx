import { useEffect, useMemo, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { hasAnyExperience } from '@/lib/lifeExperiences';
import { LifeExperiencesSheet } from './LifeExperiencesSheet';

const COOLDOWN_KEY = 'theralink_life_experiences_cooldown_until';
const RE_PROMPT_NEW_DAYS = 60;
const RE_PROMPT_REFRESH_DAYS = 120;
const SHORT_COOLDOWN_HOURS = 24;

export function UpdateExperiencesPrompt() {
  const { user, profile, refreshProfile } = useAuth();
  const [show, setShow] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  const hasExperiences = useMemo(
    () => hasAnyExperience((profile as any)?.life_experiences),
    [profile],
  );

  const promptedAt = (profile as any)?.life_experiences_prompted_at as string | null | undefined;

  // Variant: "new" = never told us, "refresh" = old data
  const variant: 'new' | 'refresh' | null = useMemo(() => {
    if (!profile) return null;
    const promptedMs = promptedAt ? new Date(promptedAt).getTime() : 0;
    const ageDays = promptedAt ? (Date.now() - promptedMs) / (1000 * 60 * 60 * 24) : Infinity;

    if (!hasExperiences) {
      // Show if never asked, OR last asked > RE_PROMPT_NEW_DAYS ago
      if (ageDays >= RE_PROMPT_NEW_DAYS) return 'new';
      return null;
    }
    // Has experiences — only re-ask occasionally to keep it fresh
    if (ageDays >= RE_PROMPT_REFRESH_DAYS) return 'refresh';
    return null;
  }, [profile, hasExperiences, promptedAt]);

  useEffect(() => {
    if (!user || !profile) return;
    if (!variant) { setShow(false); return; }
    const cooldown = Number(localStorage.getItem(COOLDOWN_KEY) || '0');
    if (cooldown && Date.now() < cooldown) { setShow(false); return; }
    setShow(true);
  }, [user, profile, variant]);

  const handleNotNow = async () => {
    setShow(false);
    localStorage.setItem(
      COOLDOWN_KEY,
      String(Date.now() + SHORT_COOLDOWN_HOURS * 60 * 60 * 1000),
    );
    if (!user) return;
    await supabase
      .from('profiles')
      .update({ life_experiences_prompted_at: new Date().toISOString() })
      .eq('id', user.id);
    await refreshProfile();
  };

  const handleEditorChange = (open: boolean) => {
    setEditorOpen(open);
    if (!open) {
      // After save the profile.life_experiences updates → variant becomes null → card hides.
      // After cancel we leave the card visible.
    }
  };

  if (!show) return null;

  const isRefresh = variant === 'refresh';

  return (
    <>
      <div className="rounded-2xl border-[1.5px] border-card-border bg-card p-4 md:p-5 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">
              {isRefresh
                ? 'Anything shifted recently?'
                : 'Theralink now understands more of life'}
            </p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              {isRefresh
                ? "It's been a while — take a moment to update what you're carrying. We'll reshape check-ins, tools, and circles around it."
                : "Tell us what you're holding right now — grief, a breakup, burnout, a new chapter. We'll shape check-ins, tools, and circles around it."}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Button size="sm" variant="hero" onClick={() => setEditorOpen(true)}>
                {isRefresh ? 'Update' : 'Update now'}
              </Button>
              <Button size="sm" variant="ghost" onClick={handleNotNow}>
                Not now
              </Button>
            </div>
          </div>
          <button
            type="button"
            onClick={handleNotNow}
            aria-label="Dismiss"
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <LifeExperiencesSheet open={editorOpen} onOpenChange={handleEditorChange} />
    </>
  );
}
