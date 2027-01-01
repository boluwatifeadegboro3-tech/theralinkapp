import { finishFocusStep } from '@/lib/focusActionPlan';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { mainButton, quietButton, StepActions } from '@/components/layout/StepParts';
import { StepScreen } from '@/components/tools/real/Parts';
import HERO from '@/assets/auth-misty-river.webp';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { toast } from '@/hooks/use-toast';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { useActionCompletion } from '@/hooks/useActionCompletion';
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

  const skip = () => {
    if (tickRef.current) window.clearInterval(tickRef.current);
    advance();
  };

  return (
    <div className="min-h-screen bg-background pb-28">
      <main className="mx-auto w-full max-w-2xl px-4 pt-4">
        {!selected && (
          <>
            <PhotoHeader
              image={HERO}
              title={say('Cold reset')}
              subtitle={t('coldReset.intro')}
              back={{ fallback: '/dashboard', label: say('Back') }}
            />
            <ol className="mt-4 divide-y divide-card-border px-1">
              {OPTIONS.map((o, i) => (
                <li key={o.id} className="flex items-center gap-4 py-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest/10 font-display text-[18px] text-forest dark:text-foreground" aria-hidden="true">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[17px] font-semibold leading-snug text-foreground">{say(o.label)}</p>
                    <p className="mt-0.5 text-[14.5px] leading-snug text-muted-foreground">{say(o.detail)}</p>
                  </div>
                  <span className="shrink-0 text-[14px] tabular-nums text-muted-foreground">{o.seconds}s</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 rounded-[18px] bg-muted px-4 py-3.5 text-[14.5px] leading-relaxed text-foreground">{t('coldReset.caution')}</p>
            <div className="mt-6 grid md:max-w-md">
              <button type="button" className={mainButton} onClick={() => setStepIdx(0)}>{say('Start')}</button>
            </div>
          </>
        )}

        {selected && !done && (
          <StepScreen onBack={() => setStepIdx(stepIdx! > 0 ? stepIdx! - 1 : null)} at={stepIdx!} of={OPTIONS.length} title={say(selected.label)}>
            <p className="mt-2.5 text-[17px] leading-relaxed text-muted-foreground">{say(selected.detail)}</p>
            <div className="flex flex-1 items-center justify-center py-10">
              {selected.id === 'exhale'
                ? <BreathCircle elapsed={selected.seconds - remaining} />
                : <p className="font-display text-[104px] leading-none tabular-nums text-forest dark:text-foreground">{remaining}</p>}
            </div>
            <StepActions>
              <button type="button" className={quietButton} onClick={skip}>{stepIdx === OPTIONS.length - 1 ? say('Finish') : say('Next step')}</button>
            </StepActions>
          </StepScreen>
        )}

        {done && (
          <StepScreen onBack={() => { setDone(false); setStepIdx(null); }} title={say('Done.')}>
            <p className="mt-2.5 text-[17px] leading-relaxed text-foreground">{say('Notice your breath. Anything shift, even slightly?')}</p>
            <StepActions>
              <button type="button" className={mainButton} onClick={logCompletion}>{say("I'm done")}</button>
            </StepActions>
          </StepScreen>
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
      <div className="relative h-56 w-56 flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-full border border-forest/30 bg-forest/10"
          style={{
            transform: `scale(${mounted && inhaling ? 1 : 0.55})`,
            transition: reduce ? 'none' : `transform ${inhaling ? 4 : 6}s ease-in-out`,
          }}
        />
        <span className="relative font-display text-[20px] text-forest dark:text-foreground">{inhaling ? say('Breathe in') : say('Breathe out')}</span>
      </div>
    </div>
  );
}
