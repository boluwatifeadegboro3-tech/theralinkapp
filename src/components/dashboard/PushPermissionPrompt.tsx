import { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { usePushPreferences } from '@/hooks/usePushPreferences';

/**
 * Asks for notification permission only once someone has settled in —
 * after at least three check-ins — never on a first visit.
 */
const MIN_CHECK_INS = 3;

export function PushPermissionPrompt() {
  const { user } = useAuth();
  const { isSupported, permission, subscribe, loading: pushLoading } = usePushNotifications();
  const { prefs, loading, update } = usePushPreferences();
  const { toast } = useToast();
  const [eligible, setEligible] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!user) return;
    (async () => {
      const { count } = await supabase
        .from('check_ins')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id);
      if (!cancelled) setEligible((count ?? 0) >= MIN_CHECK_INS);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const show =
    !hidden &&
    eligible &&
    isSupported &&
    !loading &&
    permission === 'default' &&
    !prefs.push_enabled &&
    !prefs.push_prompt_dismissed_at;

  if (!show) return null;

  const enable = async () => {
    const ok = await subscribe();
    if (ok) {
      await update({ push_enabled: true });
      toast({
        title: 'Reminders on',
        description: 'One gentle nudge a day, at a time you can change in settings.',
      });
    }
    setHidden(true);
  };

  const dismiss = async () => {
    setHidden(true);
    await update({ push_prompt_dismissed_at: new Date().toISOString() });
  };

  return (
    <div
      className="rounded-2xl p-4 relative"
      style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--cream-deep))' }}
    >
      <button
        onClick={dismiss}
        aria-label="Dismiss reminder prompt"
        className="absolute top-3 right-3 p-1 rounded-full"
        style={{ color: 'hsl(var(--ink-muted))' }}
      >
        <X className="w-4 h-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <span
          className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'hsl(var(--cream-deep))', color: 'hsl(var(--ink-soft))' }}
        >
          <BellRing className="w-4 h-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[14.5px] font-semibold" style={{ color: 'hsl(var(--ink))' }}>
            Want a daily reminder?
          </p>
          <p className="text-[13px] mt-1 leading-relaxed" style={{ color: 'hsl(var(--ink-soft))' }}>
            You have been checking in regularly. We can send one quiet nudge a day — and nothing
            else unless you ask for it.
          </p>
          <div className="flex flex-wrap gap-3 mt-3">
            <button
              onClick={enable}
              disabled={pushLoading}
              className="rounded-full px-4 py-2 text-[13px] font-semibold"
              style={{ background: 'hsl(var(--forest))', color: '#fff' }}
            >
              Turn on reminders
            </button>
            <button
              onClick={dismiss}
              className="rounded-full px-4 py-2 text-[13px]"
              style={{ color: 'hsl(var(--ink-soft))' }}
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
