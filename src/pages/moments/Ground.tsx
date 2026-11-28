import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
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
      <div className="pt-4 pb-3 relative z-10">
        <h1
          className="text-[30px] font-medium leading-[1.1] tracking-tight"
          style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest))' }}
        >
          {t('ground.headingPlain')} <em style={{ color: 'hsl(var(--forest))' }}>{t('ground.headingEmphasis')}</em>
        </h1>
        <p
          className="text-[14px] mt-2"
          style={{ color: 'hsl(var(--muted-foreground))', fontFamily: "'DM Mono', monospace", letterSpacing: '1px' }}
        >
          {t('ground.countdown')}
        </p>
        <MomentHowTo>{t('ground.howItWorks')}</MomentHowTo>
      </div>

      <AnimatePresence mode="wait">
      {!done ? (
        <SoftTransition key="active" intent="crisis" className="space-y-2.5 mt-3">
          <MomentStepCounter step={Math.min(active + 1, SENSES.length)} total={SENSES.length} color="hsl(var(--muted-foreground))" trackColor="hsl(var(--muted))" fillColor="hsl(var(--forest))" />
          <ol className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-muted-foreground" aria-label={t('ground.countdown')}>
            {SENSES.map((sense, index) => <li key={sense.n} aria-current={index === active ? 'step' : undefined} className={index === active ? 'font-semibold text-primary' : index < active ? 'line-through' : ''}>{sense.n} · {sense.name}</li>)}
          </ol>
          {SENSES[active] && <div className="mt-6 border-y border-border py-8 text-left">
            <div className="grid grid-cols-[auto_1fr] items-start gap-5">
              <span className="font-display text-5xl text-primary">{SENSES[active].n}</span>
              <div className="min-w-0">
                <h2 className="font-display text-xl text-foreground">{SENSES[active].name}</h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{SENSES[active].hint}</p>
              </div>
            </div>
            <Button onClick={() => setActive(active + 1)} className="mt-6 w-full sm:w-auto">{t('ground.tapWhenReady')}</Button>
          </div>}
          <p className="mt-4 text-center text-sm text-muted-foreground">{t('ground.tapToContinue')}</p>
        </SoftTransition>
      ) : (
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col items-center justify-center text-center">
          <p
            className="text-[22px] italic mb-2"
            style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest))' }}
          >
            {t('ground.done')}
          </p>
          <MomentReflection
            momentId="ground"
            textColor="hsl(var(--muted-foreground))"
            pillBg="hsl(var(--card))"
            pillBorder="hsl(var(--border))"
            pillText="hsl(var(--forest))"
            accentColor="hsl(var(--forest))"
          />
        </SoftTransition>
      )}
      </AnimatePresence>

    </MomentChrome>
  );
}
