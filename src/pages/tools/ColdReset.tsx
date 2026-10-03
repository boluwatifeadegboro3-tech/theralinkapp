import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Snowflake, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { toast } from 'sonner';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { useActionCompletion } from '@/hooks/useActionCompletion';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useTranslation } from 'react-i18next';

type Option = { id: string; label: string; detail: string; seconds: number };

const OPTIONS: Option[] = [
  { id: 'face', label: 'Cold water on your face', detail: '30 seconds. Splash, hold, repeat.', seconds: 30 },
  { id: 'ice', label: 'Hold an ice cube', detail: 'In your palm or against your wrist.', seconds: 60 },
  { id: 'shower', label: 'Cold shower', detail: 'One minute. Just your face and chest is enough.', seconds: 60 },
];

/**
 * /tools/cold-reset — single-screen cold-exposure reset.
 *
 * Targets the mammalian dive reflex / vagal slowdown. Three concrete options,
 * a simple countdown, and one-tap completion logging to user_tool_entries.
 */
export default function ColdReset() {
  usePageMeta({
    title: 'Cold reset · Theralink',
    description: 'A 30-second physiological reset using cold.',
  });
  const { t } = useTranslation('tools');
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const { user } = useAuth();
  const { logCompletion: logActionCompletion } = useActionCompletion();
  const [selected, setSelected] = useState<Option | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [done, setDone] = useState(false);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!selected || done) return;
    setRemaining(selected.seconds);
    tickRef.current = window.setInterval(() => {
      setRemaining((s) => {
        if (s <= 1) {
          if (tickRef.current) window.clearInterval(tickRef.current);
          setDone(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [selected, done]);

  const logCompletion = async () => {
    if (!user || !selected) return;
    try {
      const { error } = await (supabase as any).from('user_tool_entries').insert({
        user_id: user.id,
        tool_type: 'cold_reset',
        entry_data: { option: selected.id, seconds: selected.seconds },
      });
      if (error) throw error;
      triggerIntelligenceUpdate();
      toast.success(t('coldReset.toastLoggedTitle'));
    } catch {
      toast.error(t('coldReset.toastLogFailedTitle'));
    }
    void logActionCompletion({
      actionTitle: `Cold reset · ${selected.label}`,
      actionSource: 'tool',
      sourceId: selected.id,
      checkinId: null,
      focusArea: 'Emotional regulation',
      route: '/tools/cold-reset',
    });
    // Sent here from a moment's "same/worse" screen — go back to it and ask
    // "how are you now" instead of dropping onto the dashboard.
    navigate(returnTo || '/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="px-5 pt-4 pb-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => (returnTo ? navigate(returnTo) : goBack())}
          className="font-sans"
        >
          <ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" />
          Back
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 max-w-md mx-auto w-full pb-28">
        <div
          aria-hidden
          className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-5 text-primary"
        >
          <Snowflake className="h-7 w-7" />
        </div>

        {!selected && (
          <div className="w-full space-y-3 text-center">
            <h1 className="font-display text-2xl text-foreground">Cold reset</h1>
            <p className="text-sm text-muted-foreground mb-4">
              Cold on the face slows your heart rate within seconds. Pick one.
            </p>
            <div className="space-y-2.5 text-left">
              {OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setSelected(o)}
                  className="w-full rounded-2xl bg-card border border-border px-4 py-3.5 hover:border-primary/50 transition-colors"
                >
                  <p className="font-medium text-foreground">{o.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{o.detail}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {selected && !done && (
          <div className="w-full text-center space-y-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{selected.label}</p>
            <div className="text-7xl font-display tabular-nums text-primary">{remaining}</div>
            <p className="text-sm text-muted-foreground">{selected.detail}</p>
            <button
              type="button"
              onClick={() => {
                if (tickRef.current) window.clearInterval(tickRef.current);
                setDone(true);
              }}
              className="text-xs text-muted-foreground underline underline-offset-2"
            >
              Skip the timer
            </button>
          </div>
        )}

        {done && (
          <div className="w-full text-center space-y-5">
            <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
            <h2 className="font-display text-xl text-foreground">Done.</h2>
            <p className="text-sm text-muted-foreground">
              Notice your breath. Anything shift, even slightly?
            </p>
            <Button onClick={logCompletion} className="w-full">
              I'm done
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
