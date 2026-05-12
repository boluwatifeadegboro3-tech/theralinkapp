import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

const DISMISS_KEY = 'theralink_life_experiences_prompt_dismissed_v1';

export function UpdateExperiencesPrompt() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!user || !profile) return;
    if (localStorage.getItem(DISMISS_KEY)) return;
    const existing = (profile as any)?.life_experiences;
    const hasAny = Array.isArray(existing) && existing.length > 0;
    if (!hasAny) setShow(true);
  }, [user, profile]);

  const dismiss = async (persistEmpty = true) => {
    localStorage.setItem(DISMISS_KEY, '1');
    setShow(false);
    if (persistEmpty && user) {
      // mark as seen by writing an empty array if missing — avoids re-showing
      await supabase
        .from('profiles')
        .update({ life_experiences: [] as any })
        .eq('id', user.id);
    }
  };

  if (!show) return null;

  return (
    <div className="rounded-2xl border-[1.5px] border-card-border bg-card p-4 md:p-5 mb-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">
            Theralink now understands more of life
          </p>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            Tell us what you're holding right now — grief, a breakup, burnout, a new chapter. We'll shape check-ins, tools, and circles around it.
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            <Button
              size="sm"
              variant="hero"
              onClick={() => {
                localStorage.setItem(DISMISS_KEY, '1');
                navigate('/profile?section=life_experiences');
              }}
            >
              Update now
            </Button>
            <Button size="sm" variant="ghost" onClick={() => dismiss(false)}>
              Not now
            </Button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => dismiss(false)}
          aria-label="Dismiss"
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
