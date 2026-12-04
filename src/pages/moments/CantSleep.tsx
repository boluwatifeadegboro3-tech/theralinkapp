import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { MomentStepCounter } from '@/components/moments/MomentStepCounter';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useMomentWritingSave } from '@/hooks/useMomentWritingSave';
import { Button } from '@/components/ui/button';
import { holdClockWhileHidden } from '@/lib/momentPractice';

const CREAM = 'hsl(var(--forest))';
const SOFT = 'hsl(var(--forest) / 0.62)';

type ToolId = 'breath' | 'dump' | 'scan';

const BREATH_PHASES = [
  { name: 'breathe in', secs: 4 },
  { name: 'breathe out', secs: 6 },
];

/** 01 · I can't sleep — midnight navy, faint stars, slow tools only. */
export default function CantSleep() {
  usePageMeta({
    title: "Can't sleep",
    description:
      'Ease toward sleep without forcing it: a slow breathing rhythm, a brain dump to put your thoughts down, and a head-to-toe body scan.',
  });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const { save, saving } = useMomentWritingSave('cant_sleep_write');
  // Breath needs nothing typed and nothing decided, so it's the default
  // starting tool — not an equal third of a menu the person has to choose
  // between before anything helps. Brain dump and body scan stay one tap
  // away as small secondary links, same "one guided default + secondary
  // links" pattern as Anger/Overthinking/Overwhelmed.
  const [tool, setTool] = useMomentState<ToolId | null>('tool', 'breath');
  const [done, setDone] = useMomentState('done', false);
  // "How are you feeling now?" only comes after all three things are done.
  // Finishing one moves straight into the next one — no detour back to the
  // list in between.
  const [completed, setCompleted] = useMomentState<ToolId[]>('completed', []);
  const [engagedTools, setEngagedTools] = useMomentState<ToolId[]>('engagedTools', []);
  const [dumpText, setDumpText] = useMomentState('dumpText', '');

  // The Brain Dump step's writing was previously pure local state inside
  // BrainDump, discarded the instant it unmounted — same gap already fixed
  // for Overthinking's "write it down" step.
  const persistDump = (text: string) => save({ thought: text });

  const TOOLS: { id: ToolId; label: string }[] = [
    { id: 'breath', label: t('cant_sleep.toolBreathLabel') },
    { id: 'dump', label: t('cant_sleep.toolDumpLabel') },
    { id: 'scan', label: t('cant_sleep.toolScanLabel') },
  ];

  const finishTool = async (id: ToolId, text?: string, engaged = true) => {
    if (saving) return;
    if (id === 'dump' && text && !(await persistDump(text))) return;
    if (id === 'dump') setDumpText(text?.trim() ?? '');
    const didPractice = id === 'dump' ? !!text?.trim() : engaged;
    if (didPractice) setEngagedTools((previous) => previous.includes(id) ? previous : [...previous, id]);
    const next = completed.includes(id) ? completed : [...completed, id];
    setCompleted(next);
    if (next.length >= TOOLS.length) {
      setTool(null);
      setDone(true);
      return;
    }
    const upcoming = TOOLS.find((tl) => !next.includes(tl.id));
    setTool(upcoming ? upcoming.id : null);
  };

  const stars = useMemo(
    () => Array.from({ length: 26 }, (_, i) => ({
      left: (i * 37) % 100,
      top: (i * 61) % 88,
      delay: (i % 7) * 0.9,
      size: i % 3 === 0 ? 2.5 : 1.6,
    })),
    [],
  );

  return (
    <MomentChrome
      background="linear-gradient(180deg, #0b1224 0%, #131c33 55%, #0d1526 100%)"
    >
      {/* Stars — the only animation, very soft */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        {stars.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              background: 'hsl(var(--forest))',
              opacity: 0.35,
              animation: `theralink-star 6s ease-in-out ${s.delay}s infinite`,
            }}
          />
        ))}
        <style>{`@keyframes theralink-star{0%,100%{opacity:0}50%{opacity:0}}`}</style>
      </div>

      {!done && tool && (
        <div className="relative z-10 pt-2">
          <MomentStepCounter step={completed.length + 1} total={3} color={SOFT} trackColor="hsl(var(--forest) / 0.12)" fillColor="hsl(var(--forest) / 0.6)" />
        </div>
      )}
      <AnimatePresence mode="wait">
      {tool === 'breath' && !done && (
        <SoftTransition key="breath" intent="crisis">
          {completed.length === 0 && (
            <div className="pt-4">
              {/* Moon */}
              <div className="flex justify-center mb-6">
                <div
                  className="rounded-full"
                  style={{
                    width: 84,
                    height: 84,
                    background: 'radial-gradient(circle at 35% 35%, hsl(var(--cream)) 0%, hsl(var(--sage-pale)) 55%, hsl(var(--forest) / 0.35) 100%)',
                    boxShadow: '0 0 44px hsl(var(--forest) / 0.35)',
                  }}
                />
              </div>

              <h1
                className="text-[27px] leading-tight text-center"
                style={{ fontFamily: "var(--font-display)", color: CREAM }}
              >
                {t('cant_sleep.headingPlain')} <em>{t('cant_sleep.headingEmphasis')}</em>
              </h1>
              <p className="text-center text-[13.5px] mt-2" style={{ color: SOFT }}>
                {t('cant_sleep.subtitle')}
              </p>

              <p
                className="text-[14px] italic text-center mt-6 mb-3 px-2"
                style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest) / 0.8)' }}
              >
                “{t('cant_sleep.quote')}”
              </p>
              <MomentHowTo>{t('cant_sleep.howItWorks')}</MomentHowTo>
            </div>
          )}
          <SleepBreath onDone={(engaged) => finishTool('breath', undefined, engaged)} />
        </SoftTransition>
      )}
      {tool === 'dump' && !done && (
        <SoftTransition key="dump" intent="crisis">
          <BrainDump saving={saving} onDone={(text) => finishTool('dump', text)} />
        </SoftTransition>
      )}
      {tool === 'scan' && !done && (
        <SoftTransition key="scan" intent="crisis">
          <BodyScan onDone={(engaged) => finishTool('scan', undefined, engaged)} />
        </SoftTransition>
      )}

      {/* "That's enough for now" above always finishes the active tool and
          moves straight into the next uncompleted one — no menu screen in
          between. The other two stay one tap away the whole time, not just
          before anything's started, so changing your mind mid-way (e.g.
          breath isn't working tonight) doesn't mean finishing it first. */}
      {!done && tool && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-3" aria-label="Steps">
          {TOOLS.map((tl, i) => {
            const isNow = tl.id === tool;
            const isDone = completed.includes(tl.id);
            return (
              <span
                key={tl.id}
                className="text-[11.5px] px-2.5 py-1 rounded-full"
                style={{
                  color: isNow ? CREAM : SOFT,
                  border: `1px solid ${isNow ? 'hsl(var(--forest) / 0.5)' : 'hsl(var(--forest) / 0.15)'}`,
                  textDecoration: isDone ? 'line-through' : 'none',
                }}
              >
                {t('cant_sleep.stepN', { n: i + 1, defaultValue: 'Step {{n}}' })} · {tl.label}
              </span>
            );
          })}
        </div>
      )}
      {!done && <div className="mt-4 text-center"><Button variant="ghost" disabled={saving} onClick={() => setDone(true)}>{t('cant_sleep.done')}</Button></div>}


      {done && (
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col items-center justify-center pt-8">
          <p
            className="text-[22px] italic text-center"
            style={{ fontFamily: "var(--font-display)", color: CREAM }}
          >
            {t('cant_sleep.done')}
          </p>
          <p className="text-[13px] text-center mt-1.5" style={{ color: SOFT }}>
            {t('cant_sleep.doneBody')}
          </p>
          <MomentReflection
            momentId="cant_sleep"
            engaged={engagedTools.length > 0}
            theraRef={dumpText}
            textColor={SOFT}
            pillBg="hsl(var(--forest) / 0.08)"
            pillBorder="hsl(var(--forest) / 0.22)"
            pillText={CREAM}
            accentColor="hsl(var(--forest))"
          />
        </SoftTransition>
      )}
      </AnimatePresence>
    </MomentChrome>
  );
}

function SleepBreath({ onDone }: { onDone: (engaged: boolean) => void }) {
  const { t } = useTranslation('moments');
  const [idx, setIdx] = useState(0);
  const [count, setCount] = useState(BREATH_PHASES[0].secs);
  const [round, setRound] = useState(1);
  // Initialized to 0, not performance.now() (impure during render) — set to
  // the real mount time by the effect below, which always runs (and the
  // tick effect's first requestAnimationFrame always fires) after it.
  const startRef = useRef(0);
  const total = BREATH_PHASES.reduce((s, p) => s + p.secs, 0);
  // The circle must be visibly animating the instant this screen opens — no
  // dead first frame. It mounts at a neutral scale, then on the very next
  // paint we flip to the phase's target scale so the CSS transition kicks
  // off immediately instead of the browser just painting the end state.
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    startRef.current = performance.now();
  }, []);

  useEffect(() => {
    const raf1 = requestAnimationFrame(() => setAnimateIn(true));
    return () => cancelAnimationFrame(raf1);
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const elapsed = (performance.now() - startRef.current) / 1000;
      const cycles = Math.floor(elapsed / total);
      if (cycles >= 6) { onDone(true); return; }
      const inCycle = elapsed - cycles * total;
      let acc = 0; let p = 0;
      for (let i = 0; i < BREATH_PHASES.length; i++) {
        if (inCycle < acc + BREATH_PHASES[i].secs) { p = i; break; }
        acc += BREATH_PHASES[i].secs;
      }
      setIdx(p);
      setCount(Math.max(1, Math.ceil(BREATH_PHASES[p].secs - (inCycle - acc))));
      setRound(cycles + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const release = holdClockWhileHidden(startRef, () => performance.now());
    return () => { cancelAnimationFrame(raf); release(); };
  }, [onDone, total]);

  const phaseLabel = idx === 0 ? t('cant_sleep.breatheIn') : t('cant_sleep.breatheOut');
  const targetScale = idx === 1 ? 0.72 : 1.16;
  const scale = animateIn ? targetScale : 1;

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[420px]">
      <div
        className="rounded-full flex flex-col items-center justify-center"
        style={{
          width: 170,
          height: 170,
          background: 'radial-gradient(circle, hsl(var(--forest) / 0.28) 0%, hsl(var(--forest) / 0) 70%)',
          border: '1px solid hsl(var(--forest) / 0.35)',
          color: CREAM,
          transform: `scale(${scale})`,
          transition: `transform ${BREATH_PHASES[idx].secs}s ease-in-out`,
        }}
      >
        <span className="text-[13px] italic mb-1" style={{ fontFamily: "var(--font-display)" }}>
          {phaseLabel}
        </span>
        <span className="text-[28px]" style={{ fontFamily: "'DM Mono', monospace" }}>{count}</span>
      </div>
      <p className="text-[12px] mt-8" style={{ color: SOFT, letterSpacing: '1px' }}>
        {t('cant_sleep.roundOf6', { round })}
      </p>
      <button type="button" onClick={() => onDone(round > 1)} className="mt-4 text-[12.5px] underline" style={{ color: SOFT }}>
        {t('newMoments.skipStep')}
      </button>
    </div>
  );
}

function BrainDump({ onDone, saving }: { onDone: (text: string) => void; saving: boolean }) {
  const { t } = useTranslation('moments');
  const [text, setText] = useMomentState('text', '');
  return (
    <div className="flex-1 flex flex-col pt-6">
      <p className="text-[20px] italic" style={{ fontFamily: "var(--font-display)", color: CREAM }}>
        {t('cant_sleep.brainDumpHeading')}
      </p>
      <p className="text-[13px] mt-1.5" style={{ color: SOFT }}>
        {t('cant_sleep.brainDumpBody')}
      </p>
      <textarea
        autoFocus
        value={text}
        maxLength={5000} onChange={(e) => setText(e.target.value)}
        rows={9}
        placeholder={t('cant_sleep.brainDumpPlaceholder')}
        className="mt-5 w-full rounded-2xl p-4 text-[14px] bg-transparent outline-none resize-none"
        style={{ border: '1px solid hsl(var(--forest) / 0.18)', color: CREAM }}
      />
      <button
        type="button"
        disabled={saving} onClick={() => onDone(text)}
        className="mt-4 w-full rounded-full py-3 text-[13.5px]"
        style={{ background: 'hsl(var(--forest) / 0.12)', border: '1px solid hsl(var(--forest) / 0.22)', color: CREAM }}
      >
        {t('cant_sleep.leaveItHere')}
      </button>
    </div>
  );
}

function BodyScan({ onDone }: { onDone: (engaged: boolean) => void }) {
  const { t } = useTranslation('moments');
  const SCAN_PARTS = [
    t('cant_sleep.scanPart1'), t('cant_sleep.scanPart2'), t('cant_sleep.scanPart3'),
    t('cant_sleep.scanPart4'), t('cant_sleep.scanPart5'), t('cant_sleep.scanPart6'),
    t('cant_sleep.scanPart7'), t('cant_sleep.scanPart8'), t('cant_sleep.scanPart9'),
  ];
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setI((prev) => {
        if (prev >= SCAN_PARTS.length - 1) { clearInterval(id); onDone(true); return prev; }
        return prev + 1;
      });
    }, 9000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[420px] text-center">
      <p className="text-[12px] uppercase mb-4" style={{ color: SOFT, letterSpacing: '2px' }}>
        {t('cant_sleep.bodyScanLabel')}
      </p>
      <p className="text-[24px] italic" style={{ fontFamily: "var(--font-display)", color: CREAM }}>
        {t('cant_sleep.letPartRest', { part: SCAN_PARTS[i] })}
      </p>
      <p className="text-[12.5px] mt-3" style={{ color: SOFT }}>
        {t('cant_sleep.scanProgress', { current: i + 1, total: SCAN_PARTS.length })}
      </p>
      <button type="button" onClick={() => onDone(i > 0)} className="mt-8 text-[12.5px] underline" style={{ color: SOFT }}>
        {t('newMoments.skipStep')}
      </button>
    </div>
  );
}
