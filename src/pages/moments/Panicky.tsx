import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Droplets, Footprints, Wind } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentStepCounter } from '@/components/moments/MomentStepCounter';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { resumeStepFor, saveActiveActivity, clearActiveActivity } from '@/lib/activeActivity';
import { BreathingVisual } from '@/components/BreathingVisual';

const CREAM = 'hsl(var(--forest))';
const SOFT = 'hsl(var(--forest) / 0.62)';

/** 07 · My body feels panicky — deep teal, pulse rings, body before cognition. */
export default function Panicky() {
  usePageMeta({
    title: 'Body feels panicky',
    description:
      'Physical first steps for panic: cold water on your face or wrists, feet pressed into the floor, and breathing out longer than you breathe in.',
  });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const [stage, setStage] = useMomentState('stage', () => resumeStepFor('panicky'));
  const [done, setDone] = useMomentState('done', false);
  const [breathIn, setBreathIn] = useState(true);

  // Surfaces this moment on the dashboard's "Resume" card if the person
  // leaves part-way through, same as Right Now's other resumable exercises.
  useEffect(() => {
    if (done) clearActiveActivity('panicky');
    else if (stage > 0) saveActiveActivity({ id: 'panicky', title: 'Body feels panicky', route: '/moments/panicky', step: stage, total: 3 });
  }, [stage, done]);

  const ANCHORS = [
    { icon: Droplets, label: t('panicky.anchor1Label'), body: t('panicky.anchor1Body') },
    { icon: Footprints, label: t('panicky.anchor2Label'), body: t('panicky.anchor2Body') },
    { icon: Wind, label: t('panicky.anchor3Label'), body: t('panicky.anchor3Body') },
  ];

  useEffect(() => {
    if (stage !== 2 || done) return;
    let inhale = true;
    const id = setInterval(() => {
      inhale = !inhale;
      setBreathIn(inhale);
    }, 6000);
    return () => clearInterval(id);
  }, [stage, done]);

  const pill = {
    background: 'hsl(var(--forest) / 0.1)',
    border: '1px solid hsl(var(--forest) / 0.24)',
    color: CREAM,
  };

  return (
    <MomentChrome
      background="linear-gradient(180deg, #08302e 0%, #0f4541 55%, #0a3330 100%)"
    >
      {/* Pulse rings — the racing heart, mirrored */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-0" aria-hidden>
        <BreathingVisual
          variant="pulse"
          inhaleSeconds={1.7}
          exhaleSeconds={1.7}
          restSize={220}
          borderColor="rgba(120,200,186,0.22)"
        />
      </div>

      <AnimatePresence mode="wait">
      {!done ? (
        <SoftTransition key="active" intent="crisis" className="pt-4">
          <h1 className="text-[26px] leading-tight" style={{ fontFamily: "var(--font-display)", color: CREAM }}>
            {t('panicky.headingPlain')} <em>{t('panicky.headingEmphasis')}</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('panicky.subtitle')}
          </p>
          <p
            className="text-[14px] italic mt-5 mb-3"
            style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest) / 0.82)' }}
          >
            “{t('panicky.quote')}”
          </p>
          <MomentHowTo>{t('panicky.howItWorks')}</MomentHowTo>
          <MomentStepCounter step={Math.min(stage + 1, ANCHORS.length)} total={ANCHORS.length} color={SOFT} trackColor="hsl(var(--forest) / 0.12)" fillColor="hsl(var(--forest) / 0.6)" />

          <div className="flex flex-col gap-2.5">
            {ANCHORS.map((a, i) => {
              const Icon = a.icon;
              const current = i === stage;
              const passed = i < stage;
              return (
                <div
                  key={a.label}
                  className="rounded-2xl px-4 py-4"
                  style={{
                    background: current ? 'hsl(var(--forest) / 0.14)' : 'hsl(var(--forest) / 0.05)',
                    border: `1px solid ${current ? 'hsl(var(--forest) / 0.3)' : 'hsl(var(--forest) / 0.12)'}`,
                    color: CREAM,
                    opacity: passed ? 0.5 : 1,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.5} />
                    <div className="flex-1">
                      <p className="text-[14px]">{a.label}</p>
                      <p className="text-[12.5px]" style={{ color: SOFT }}>{a.body}</p>
                      {current && i === 2 && (
                        <p className="text-[13px] mt-2" style={{ color: CREAM }}>
                          {breathIn ? t('panicky.breathInCount') : t('panicky.breathOutCount')}
                        </p>
                      )}
                      {current && (
                        <button
                          type="button"
                          onClick={() => (i === ANCHORS.length - 1 ? setDone(true) : setStage(i + 1))}
                          className="mt-3 rounded-full px-4 py-2 text-[12.5px]"
                          style={pill}
                        >
                          {i === ANCHORS.length - 1 ? t('panicky.waveIsPassing') : t('panicky.doneNext')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p
            className="text-[15px] italic text-center mt-7"
            style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest) / 0.88)' }}
          >
            “{t('panicky.closingQuote')}”
          </p>

        </SoftTransition>
      ) : (
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-[22px] italic" style={{ fontFamily: "var(--font-display)", color: CREAM }}>
            {t('panicky.done')}
          </p>
          <MomentReflection
            momentId="panicky"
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
