import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

type Response = 'yes' | 'somewhat' | 'no';

const DISMISS_KEY = 'weekly_feedback_dismissed_at';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * A slim, inline, at-most-once-a-week feedback strip for the Progress page.
 * Never a modal; dismissible; answers persist to weekly_feedback.
 */
export function WeeklyFeedbackStrip() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [visible, setVisible] = useState(false);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    if (!user) return;
    // Respect a recent dismissal
    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (Date.now() - dismissedAt < WEEK_MS) return;

    const check = async () => {
      const since = new Date(Date.now() - WEEK_MS).toISOString();
      const { data } = await supabase
        .from('weekly_feedback')
        .select('id')
        .eq('user_id', user.id)
        .gte('created_at', since)
        .limit(1);
      if (!data || data.length === 0) setVisible(true);
    };
    check();
  }, [user]);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  };

  const respond = async (response: Response) => {
    if (!user) return;
    const { error } = await supabase.from('weekly_feedback').insert({ user_id: user.id, response });
    if (error) {
      toast({ title: 'Could not save', description: 'Please try again.', variant: 'destructive' });
      return;
    }
    setAnswered(true);
    setTimeout(() => setVisible(false), 1800);
  };

  if (!visible) return null;

  return (
    <div
      className="rounded-2xl p-4 flex items-center gap-3"
      style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--cream-deep))' }}
      role="region"
      aria-label="Weekly feedback"
    >
      {answered ? (
        <p className="text-[13px] flex-1" style={{ color: 'hsl(var(--forest))' }}>
          Thank you — that helps us make Theralink better.
        </p>
      ) : (
        <>
          <p className="text-[13px] flex-1" style={{ color: 'hsl(var(--ink))' }}>
            Did Theralink help you this week?
          </p>
          <div className="flex items-center gap-1.5">
            {(['yes', 'somewhat', 'no'] as Response[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => respond(r)}
                className="rounded-full px-3 py-1.5 text-[12.5px] capitalize transition-colors"
                style={{ border: '1px solid hsl(var(--cream-deep))', color: 'hsl(var(--forest))', background: 'hsl(var(--cream))' }}
              >
                {r}
              </button>
            ))}
          </div>
        </>
      )}
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss"
        className="shrink-0 p-1 rounded-full hover:opacity-70"
        style={{ color: 'hsl(var(--ink-muted))' }}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
