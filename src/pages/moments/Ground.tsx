import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentStepCounter } from '@/components/moments/MomentStepCounter';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { saveActiveActivity, resumeStepFor, clearActiveActivity } from '@/lib/activeActivity';

export default function Ground() {
  usePageMeta({
    title: 'Come back to your body',
    description:
      'The 5-4-3-2-1 grounding exercise: name what you can see, touch, hear, smell and taste to bring yourself back to the present.',
  });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const { user } = useAuth();
  const [active, setActive] = useMomentState('active', () => resumeStepFor('ground'));
  const done = active >= 5;

  // Remember the step so leaving mid-way never means starting over.
  useEffect(() => {
    if (done) clearActiveActivity('ground');
    else if (active > 0) saveActiveActivity({ id: 'ground', title: '5-4-3-2-1 Grounding', route: '/moments/ground', step: active, total: 5 });
  }, [active, done]);

  const SENSES = [
    { n: 5, name: t('ground.sense5Name'), hint: t('ground.sense5Hint') },
    { n: 4, name: t('ground.sense4Name'), hint: t('ground.sense4Hint') },
    { n: 3, name: t('ground.sense3Name'), hint: t('ground.sense3Hint') },
    { n: 2, name: t('ground.sense2Name'), hint: t('ground.sense2Hint') },
    { n: 1, name: t('ground.sense1Name'), hint: t('ground.sense1Hint') },
  ];

  // Mark the journey "skill" step as done as soon as the user finishes the
  // 5-4-3-2-1 sequence — independent of the optional reflection.
  useEffect(() => {
    if (!done) return;
    try { localStorage.setItem('theralink_journey_skill_done', 'true'); } catch {}
    if (user?.id) {
      saveToolEntry({
        userId: user.id,
        toolType: 'moment_ground_complete',
        entryData: { source: 'ground_sequence_complete' },
      }).then(() => triggerIntelligenceUpdate(), () => {});
    }
  }, [done, user?.id]);

  return (
    <MomentChrome
      background="linear-gradient(180deg, #e8d8c4 0%, #d4b87a 100%)"
      labelColor="rgba(168,90,62,0.55)"
    >
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[480px] h-[260px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,243,210,0.55) 0%, rgba(255,243,210,0) 70%)',
        }}
      />
      <div className="pt-4 pb-3 relative z-10">
        <h1
          className="text-[30px] font-medium leading-[1.1] tracking-tight"
          style={{ fontFamily: "var(--font-display)", color: '#5c2018' }}
        >
          {t('ground.headingPlain')} <em style={{ color: '#a85a3e' }}>{t('ground.headingEmphasis')}</em>
        </h1>
        <p
          className="text-[14px] mt-2"
          style={{ color: '#6b3a2a', fontFamily: "'DM Mono', monospace", letterSpacing: '1px' }}
        >
          {t('ground.countdown')}
        </p>
        <MomentHowTo>{t('ground.howItWorks')}</MomentHowTo>
      </div>

      <AnimatePresence mode="wait">
      {!done ? (
        <SoftTransition key="active" intent="crisis" className="space-y-2.5 mt-3">
          <MomentStepCounter step={Math.min(active + 1, SENSES.length)} total={SENSES.length} color="#6b3a2a" trackColor="rgba(168,90,62,0.15)" fillColor="rgba(168,90,62,0.7)" />
          {SENSES.map((s, i) => {
            const isActive = i === active;
            const isComplete = i < active;
            return (
              <button
                key={s.n}
                type="button"
                onClick={() => isActive && setActive(active + 1)}
                disabled={!isActive}
                className="w-full text-left rounded-2xl p-4 flex items-center gap-4 transition-all"
                style={
                  isActive
                    ? {
                        background: 'hsl(var(--cream))',
                        boxShadow: '0 12px 28px -10px rgba(168,90,62,0.3)',
                      }
                    : {
                        background: 'rgba(247,244,239,0.4)',
                        opacity: isComplete ? 0.4 : 0.6,
                      }
                }
              >
                <span
                  className="text-[40px] font-medium leading-none w-12 text-center"
                  style={{
                    fontFamily: "var(--font-display)",
                    color: '#a85a3e',
                    textDecoration: isComplete ? 'line-through' : 'none',
                  }}
                >
                  {s.n}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium" style={{ color: 'hsl(var(--ink))' }}>
                    {s.name}
                  </p>
                  {isActive && (
                    <p
                      className="text-[12px] italic mt-1"
                      style={{ color: 'hsl(var(--ink-muted))', fontFamily: "var(--font-display)" }}
                    >
                      {s.hint}
                    </p>
                  )}
                </div>
                {isActive && (
                  <span
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium animate-pulse"
                    style={{
                      background: 'rgba(168,90,62,0.12)',
                      color: '#a85a3e',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {t('ground.tapWhenReady')}
                  </span>
                )}
              </button>
            );
          })}
          <p
            className="text-center text-[12px] mt-3 font-medium"
            style={{ color: '#a85a3e', letterSpacing: '0.5px', opacity: 0.85 }}
          >
            {t('ground.tapToContinue')}
          </p>
        </SoftTransition>
      ) : (
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col items-center justify-center text-center">
          <p
            className="text-[22px] italic mb-2"
            style={{ fontFamily: "var(--font-display)", color: '#5c2018' }}
          >
            {t('ground.done')}
          </p>
          <MomentReflection
            momentId="ground"
            textColor="#6b3a2a"
            pillBg="rgba(247,244,239,0.6)"
            pillBorder="rgba(168,90,62,0.3)"
            pillText="#5c2018"
            accentColor="hsl(var(--forest))"
          />
        </SoftTransition>
      )}
      </AnimatePresence>

    </MomentChrome>
  );
}
