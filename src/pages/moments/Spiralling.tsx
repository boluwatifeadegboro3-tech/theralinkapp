import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';

const PHASES = [
  { name: 'breathe in', secs: 4, scale: 1.15 },
  { name: 'hold', secs: 7, scale: 1.15 },
  { name: 'breathe out', secs: 8, scale: 0.7 },
] as const;

const CYCLE_SECS = PHASES.reduce((s, p) => s + p.secs, 0); // 19s

export default function Spiralling() {
  usePageMeta({ title: 'A moment to slow down. Theralink', description: '' });
  const { t } = useTranslation('moments');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [count, setCount] = useState<number>(PHASES[0].secs);
  const [round, setRound] = useState(1);
  const [target, setTarget] = useState(4);
  const [done, setDone] = useState(false);
  // The circle must be visibly animating the instant this screen opens — no
  // dead first frame. It mounts at a neutral scale, then on the very next
  // paint we flip to the phase's target scale so the CSS transition kicks
  // off immediately instead of the browser just painting the end state.
  const [animateIn, setAnimateIn] = useState(false);

  // Drive everything from a single animation frame loop anchored to performance.now().
  // setInterval/setTimeout drift on iOS Safari (especially when backgrounded). rAF
  // recovers because we recompute phase from elapsed time on every tick.
  const startRef = useRef<number>(performance.now());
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
    let raf = 0;
    const tick = () => {
      if (doneRef.current) return;
      const elapsed = (performance.now() - startRef.current) / 1000;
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
    return () => cancelAnimationFrame(raf);
  }, []);

  const phase = PHASES[phaseIdx];
  const phaseLabel = phaseIdx === 0 ? t('spiralling.breatheIn') : phaseIdx === 1 ? t('spiralling.hold') : t('spiralling.breatheOut');
  const transitionDur = `${phase.secs}s`;
  const liveScale = animateIn ? phase.scale : 1;

  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, hsl(var(--forest)) 0%, #2d5142 50%, hsl(var(--forest)) 100%)"
    >
      <div className="text-center pt-6 pb-4">
        <h1
          className="text-[26px] italic font-medium leading-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--cream))' }}
        >
          {t('spiralling.heading')}
        </h1>
        <p className="text-[12.5px] mt-2" style={{ color: 'rgba(216,226,220,0.65)' }}>
          ⓘ {t('spiralling.howItWorks')}
        </p>
      </div>

      {!done ? (
        <>
          <div className="flex-1 flex items-center justify-center relative min-h-[340px]">
            {/* Echo rings */}
            {[0, 1].map((i) => (
              <div
                key={i}
                className="absolute rounded-full border"
                style={{
                  width: 180 + i * 50,
                  height: 180 + i * 50,
                  borderColor: 'rgba(216,226,220,0.18)',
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
                  'radial-gradient(circle, rgba(216,226,220,0.3) 0%, rgba(216,226,220,0) 70%)',
                border: '1px solid rgba(216,226,220,0.4)',
                color: 'hsl(var(--cream))',
                transform: `scale(${liveScale})`,
                transition: `transform ${transitionDur} ease-in-out`,
              }}
            >
              <span
                className="text-[13px] italic mb-1"
                style={{ fontFamily: "'Cormorant Garamond', serif", letterSpacing: '0.5px' }}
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

          <p
            className="text-center text-[12px] mt-2 mb-6"
            style={{ color: 'rgba(247,244,239,0.55)', letterSpacing: '1px' }}
          >
            {t('spiralling.roundLabel', { round, target })}
          </p>

          <div className="flex items-center justify-center gap-3 pb-2">
            <button
              type="button"
              onClick={() => navigate('/moments/ground')}
              className="px-5 py-2.5 rounded-full text-[13px]"
              style={{
                background: 'rgba(216,226,220,0.1)',
                border: '1px solid rgba(216,226,220,0.25)',
                color: 'hsl(var(--cream))',
              }}
            >
              {t('spiralling.tryGrounding')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/thera?from=moment_spiralling')}
              className="px-5 py-2.5 rounded-full text-[13px]"
              style={{
                background: 'rgba(216,226,220,0.1)',
                border: '1px solid rgba(216,226,220,0.25)',
                color: 'hsl(var(--cream))',
              }}
            >
              {t('spiralling.talkToThera')}
            </button>
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center">
          <p
            className="text-[22px] italic text-center mb-2"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--cream))' }}
          >
            {t('spiralling.done', { target })}
          </p>
          <p className="text-[13px] text-center" style={{ color: 'rgba(247,244,239,0.65)' }}>
            {t('spiralling.doneBody')}
          </p>
          <MomentReflection
            momentId="spiralling"
            textColor="rgba(247,244,239,0.75)"
            pillBg="rgba(216,226,220,0.08)"
            pillBorder="rgba(216,226,220,0.3)"
            pillText="hsl(var(--cream))"
            accentColor="#8aa89a"
          />
        </div>
      )}
    </MomentChrome>
  );
}
