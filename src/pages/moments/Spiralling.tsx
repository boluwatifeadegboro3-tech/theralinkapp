import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/button';
import { holdClockWhileHidden } from '@/lib/momentPractice';

const PHASES = [
  { name: 'breathe in', secs: 4, scale: 1.15 },
  { name: 'breathe out', secs: 6, scale: 0.7 },
] as const;

const CYCLE_SECS = PHASES.reduce((s, p) => s + p.secs, 0); // 19s

export default function Spiralling() {
  usePageMeta({
    title: 'A moment to slow down',
    description:
      'Gentle paced breathing without holding, with grounding and support options if breathing does not help.',
  });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const [searchParams] = useSearchParams();
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [count, setCount] = useState<number>(PHASES[0].secs);
  const [round, setRound] = useState(1);
  const [target, setTarget] = useMomentState('target', 4);
  const [done, setDone] = useMomentState('done', false);
  // The circle must be visibly animating the instant this screen opens — no
  // dead first frame. It mounts at a neutral scale, then on the very next
  // paint we flip to the phase's target scale so the CSS transition kicks
  // off immediately instead of the browser just painting the end state.
  const [animateIn, setAnimateIn] = useState(false);

  // Drive everything from a single animation frame loop anchored to performance.now().
  // setInterval/setTimeout drift on iOS Safari (especially when backgrounded). rAF
  // recovers because we recompute phase from elapsed time on every tick.
  const startRef = useRef<number | null>(null);
  const targetRef = useRef(target);
  const doneRef = useRef(false);

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  useEffect(() => {
    doneRef.current = done;
  }, [done]);

  // Returning here from a feature this moment sent the user to (e.g. the
  // cold reset tool) — skip straight back to "how are you now" instead of
  // restarting the breathing pacer.
  useEffect(() => {
    if (searchParams.get('reflect') === '1') setDone(true);
  }, [searchParams]);

  useEffect(() => {
    const raf1 = requestAnimationFrame(() => setAnimateIn(true));
    return () => cancelAnimationFrame(raf1);
  }, []);

  useEffect(() => {
    startRef.current = performance.now();
    let raf = 0;
    const tick = () => {
      if (doneRef.current) return;
      const elapsed = (performance.now() - (startRef.current ?? performance.now())) / 1000;
      const totalCycles = Math.floor(elapsed / CYCLE_SECS);
      const inCycle = elapsed - totalCycles * CYCLE_SECS;

      // Find current phase within the cycle
      let acc = 0;
      let pIdx = 0;
      for (let i = 0; i < PHASES.length; i++) {
        if (inCycle < acc + PHASES[i].secs) {
          pIdx = i;
          break;
        }
        acc += PHASES[i].secs;
      }
      const phaseElapsed = inCycle - acc;
      const remaining = Math.max(1, Math.ceil(PHASES[pIdx].secs - phaseElapsed));

      const currentRound = totalCycles + 1;
      if (currentRound > targetRef.current) {
        setDone(true);
        return;
      }

      setPhaseIdx(pIdx);
      setCount(remaining);
      setRound(currentRound);

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const release = holdClockWhileHidden(startRef, () => performance.now());
    return () => { cancelAnimationFrame(raf); release(); };
  }, []);

  const phase = PHASES[phaseIdx];
  const phaseLabel = phaseIdx === 0 ? t('spiralling.breatheIn') : t('spiralling.breatheOut');
  const transitionDur = `${phase.secs}s`;
  const liveScale = animateIn ? phase.scale : 1;

  return (
    <MomentChrome hero={{ title: t('spiralling.heading'), kicker: t('spiralling.kicker', "I'm spiralling · 1 minute") }}>

      <AnimatePresence mode="wait">
      {!done ? (
        <SoftTransition key="active" intent="crisis">
          <div className="flex-1 flex items-center justify-center relative min-h-[340px]">
            {/* Echo rings */}
            {[0, 1].map((i) => (
              <div
                key={i}
                className="absolute rounded-full border"
                style={{
                  width: 180 + i * 50,
                  height: 180 + i * 50,
                  borderColor: 'hsl(var(--forest) / 0.18)',
                  transform: `scale(${liveScale})`,
                  transition: `transform ${transitionDur} ease-in-out, opacity ${transitionDur} ease-in-out`,
                  opacity: 0.5 - i * 0.18,
                }}
              />
            ))}
            {/* Main breath circle */}
            <button
              type="button"
              onClick={() => setTarget((t) => t + 4)}
              aria-label={t('spiralling.extendAria')}
              className="rounded-full flex flex-col items-center justify-center text-center"
              style={{
                width: 160,
                height: 160,
                background:
                  'radial-gradient(circle, hsl(var(--forest) / 0.3) 0%, hsl(var(--forest) / 0) 70%)',
                border: '1px solid hsl(var(--forest) / 0.4)',
                color: 'hsl(var(--forest))',
                transform: `scale(${liveScale})`,
                transition: `transform ${transitionDur} ease-in-out`,
              }}
            >
              <span
                className="text-[13px] italic mb-1"
                style={{ fontFamily: "var(--font-display)", letterSpacing: '0.5px' }}
              >
                {phaseLabel}
              </span>
              <span
                className="text-[28px] font-medium"
                style={{ fontFamily: "'DM Mono', monospace" }}
              >
                {count}
              </span>
            </button>
          </div>

          <p className="mt-2 text-center text-[15px] text-muted-foreground">{t('spiralling.line', 'Follow the circle. Stop if you feel dizzy.')}</p>
          <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
            {Array.from({ length: target }, (_, i) => (
              <span key={i} className={`h-1 w-6 rounded-full ${i < round ? 'bg-forest' : 'bg-muted'}`} />
            ))}
          </div>
          <p className="mt-2 text-center text-[13px] text-muted-foreground">{t('spiralling.roundLabel', { round, target })}</p>
          <div className="mt-4 text-center">
            <Button variant="ghost" onClick={() => navigate('/moments/ground')} className="font-semibold text-forest">{t('spiralling.tryGrounding')} ›</Button>
          </div>
          <div className="mt-6 pb-2">
            <Button size="lg" onClick={() => setDone(true)} className="h-14 w-full rounded-full text-[16px]">{t('spiralling.finish', 'Finish')}</Button>
          </div>

        </SoftTransition>
      ) : (
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col items-center justify-center">
          <p
            className="text-[22px] italic text-center mb-2"
            style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest))' }}
          >
            {t('spiralling.done', { target })}
          </p>
          <p className="text-[13px] text-center" style={{ color: 'hsl(var(--forest) / 0.65)' }}>
            {t('spiralling.doneBody')}
          </p>
          <MomentReflection
            momentId="spiralling"
            engaged={round > 1}
            textColor="hsl(var(--forest) / 0.75)"
            pillBg="hsl(var(--forest) / 0.08)"
            pillBorder="hsl(var(--forest) / 0.3)"
            pillText="hsl(var(--forest))"
            accentColor="hsl(var(--forest))"
          />
        </SoftTransition>
      )}
      </AnimatePresence>
    </MomentChrome>
  );
}
