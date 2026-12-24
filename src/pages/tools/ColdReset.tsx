import { finishFocusStep } from '@/lib/focusActionPlan';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Snowflake, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { toast } from '@/hooks/use-toast';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { useActionCompletion } from '@/hooks/useActionCompletion';
import { useSmartBack } from '@/hooks/useSmartBack';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';

type Option = { id: string; label: string; detail: string; seconds: number };

// One reset, done in order. Finishing or skipping a step's timer moves on to
// the next step; the reset only ends after the last one.
const OPTIONS: Option[] = [
  { id: 'face', label: 'Cold water on your face', detail: 'Splash, hold, repeat. A cold cloth works too.', seconds: 30 },
  { id: 'ice', label: 'Hold something cold', detail: 'An ice cube or cold can, in your palm or against your wrist.', seconds: 60 },
  { id: 'exhale', label: 'Long slow breaths out', detail: 'Breathe in for 4, out for 6. Let your shoulders drop.', seconds: 30 },
];

export default function ColdReset() {
  const say = useSay();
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
  const [stepIdx, setStepIdx] = useState<number | null>(null);
  const selected = stepIdx === null ? null : OPTIONS[stepIdx];
  const [remaining, setRemaining] = useState(0);
  const [done, setDone] = useState(false);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!selected || done) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets the countdown and starts the interval below; not derivable during render since it's paired with the timer setup
    setRemaining(selected.seconds);
    tickRef.current = window.setInterval(() => {
      setRemaining((s) => {
        if (s <= 1) {
          if (tickRef.current) window.clearInterval(tickRef.current);
          advance();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [stepIdx, done]);

  function advance() {
    setStepIdx((i) => {
      if (i === null) return i;
      if (i >= OPTIONS.length - 1) { setDone(true); return i; }
      return i + 1;
    });
  }

  const logCompletion = async () => {
    if (!user || !selected) return;
    try {
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'cold_reset',
        entryData: { steps: OPTIONS.map((o) => o.id), seconds: OPTIONS.reduce((n, o) => n + o.seconds, 0) },
        completedAt: new Date().toISOString(),
      });
      if (error) throw error;
      triggerIntelligenceUpdate();
      toast({ title: t('coldReset.toastLoggedTitle') });
    } catch {
      toast({ title: t('coldReset.toastLogFailedTitle'), variant: 'destructive' });
    }
    void logActionCompletion({
      actionTitle: 'Cold reset',
      actionSource: 'tool',
      sourceId: 'cold_reset',
      checkinId: null,
      focusArea: 'Emotional regulation',
      route: '/tools/cold-reset',
    });
    // Sent here from a moment's "same/worse" screen — go back to it and ask
    // "how are you now" instead of dropping onto the dashboard.
    navigate(returnTo || (await finishFocusStep(searchParams.get('step'), user?.id)) || '/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="px-5 pt-4 pb-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => goBack()}
          className="font-sans"
        >
          <ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" />
          {say('Back')}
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
            <h1 className="font-display text-2xl text-foreground">{say('Cold reset')}</h1>
            <p className="text-sm text-muted-foreground mb-4">
              {t('coldReset.intro', 'Cool water can slow your heart rate and take the edge off. Three short steps, about two minutes.')}
            </p>
            <p className="text-xs text-muted-foreground">
              {t('coldReset.caution', 'Skip the cold steps if you have a heart condition, low blood pressure, an eating disorder or a condition affected by cold, unless your doctor has said it is safe. Step 3 works for everyone.')}
            </p>
            <ToolHowToCard foldSummary howTo={{
              summary: t('coldReset.howToSummary'),
              steps: t('coldReset.howToSteps', { returnObjects: true }) as string[],
            }} />
            <ol className="space-y-2.5 text-left mt-3">
              {OPTIONS.map((o, i) => (
                <li key={o.id} className="flex gap-3 rounded-2xl bg-card border border-border px-4 py-3.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{i + 1}</span>
                  <div>
                    <p className="font-medium text-foreground">{say(o.label)}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{say(o.detail)} · {o.seconds}s</p>
                  </div>
                </li>
              ))}
            </ol>
            <Button className="w-full mt-2" onClick={() => setStepIdx(0)}>{say('Start')}</Button>
          </div>
        )}

        {selected && !done && (
          <div className="w-full text-center space-y-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{say('Step {{stepIdx}} of {{number}}', { stepIdx: stepIdx! + 1, number: OPTIONS.length })}</p>
            <p className="font-display text-xl text-foreground">{say(selected.label)}</p>
            {selected.id === 'exhale' ? (
              <BreathCircle elapsed={selected.seconds - remaining} />
            ) : (
              <div className="text-7xl font-display tabular-nums text-primary">{remaining}</div>
            )}
            <p className="text-sm text-muted-foreground">{say(selected.detail)}</p>
            <button
              type="button"
              onClick={() => {
                if (tickRef.current) window.clearInterval(tickRef.current);
                advance();
              }}
              className="text-xs text-muted-foreground underline underline-offset-2"
            >
              {stepIdx === OPTIONS.length - 1 ? say('Finish') : say('Next step')}
            </button>
          </div>
        )}

        {done && (
          <div className="w-full text-center space-y-5">
            <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
            <h2 className="font-display text-xl text-foreground">{say('Done.')}</h2>
            <p className="text-sm text-muted-foreground">
              {say('Notice your breath. Anything shift, even slightly?')}
            </p>
            <Button onClick={logCompletion} className="w-full">
              {say("I'm done")}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}


// Breathe in for 4, out for 6: the circle grows on the in-breath and shrinks on the out-breath.
function BreathCircle({ elapsed }: { elapsed: number }) {
  const say = useSay();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const id = requestAnimationFrame(() => setMounted(true)); return () => cancelAnimationFrame(id); }, []);
  const inhaling = elapsed % 10 < 4;
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return (
    <div className="flex flex-col items-center gap-4 py-2" aria-live="polite">
      <div className="relative h-44 w-44 flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-full bg-primary/15 border-2 border-primary/40"
          style={{
            transform: `scale(${mounted && inhaling ? 1 : 0.55})`,
            transition: reduce ? 'none' : `transform ${inhaling ? 4 : 6}s ease-in-out`,
          }}
        />
        <span className="relative font-display text-lg text-primary">{inhaling ? say('Breathe in') : say('Breathe out')}</span>
      </div>
    </div>
  );
}
