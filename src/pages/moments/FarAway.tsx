import { useEffect } from 'react';
import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useMomentWritingSave } from '@/hooks/useMomentWritingSave';
import { Progress } from '@/components/ui/progress';

const STEPS = ['anchor0', 'anchor1', 'anchor2'];

export default function FarAway() {
  usePageMeta({
    title: 'Find your way back, slowly',
    description:
      'Three small anchors back into the room when you feel far away: name where you are, notice what is still true, and write it down.',
  });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const { save, saving } = useMomentWritingSave('faraway_anchors');
  const finishAnchors = async () => { if (await save({ where, sensation: sound, truth })) markDone('anchor2'); };
  const [where, setWhere] = useMomentState('where', '');
  const [sound, setSound] = useMomentState('sound', '');
  const [truth, setTruth] = useMomentState('truth', '');
  const [completed, setCompleted] = useMomentState<string[]>('completed', []);
  const [done, setDone] = useMomentState('done', false);

  const markDone = (id: string) => setCompleted((prev) => (prev.includes(id) ? prev : [...prev, id]));
  const skipStep = (id: string) => markDone(id);

  useEffect(() => {
    if (STEPS.every((s) => completed.includes(s))) setDone(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completed]);

  const nextStep = STEPS.find((s) => !completed.includes(s));

  const card = {
    background: 'hsl(var(--forest) / 0.18)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    border: '1px solid hsl(var(--forest) / 0.25)',
  } as const;

  const anchorLabelStyle = {
    fontFamily: "'DM Mono', monospace",
    color: 'hsl(var(--forest) / 0.65)',
    letterSpacing: '1.5px',
  } as const;

  return (
    <MomentChrome
      background="linear-gradient(180deg, #6b5f7a 0%, #c9c0d4 100%)"
      labelColor="hsl(var(--forest) / 0.55)"
      crisisColor="hsl(var(--forest) / 0.6)"
    >
      <div
        className="absolute top-0 left-0 right-0 h-[260px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at top, hsl(var(--forest) / 0.25) 0%, hsl(var(--forest) / 0) 70%)',
        }}
      />
      {!done ? (
        <>
          <div className="pt-4 pb-4 relative z-10">
            <h1
              className="text-[28px] italic font-medium leading-tight"
              style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest))' }}
            >
              {t('faraway.heading')}
            </h1>
            <p className="text-[13px] mt-2" style={{ color: 'hsl(var(--forest) / 0.75)' }}>
              {t('faraway.subtitle')}
            </p>
            <MomentHowTo>{t('faraway.howItWorks')}</MomentHowTo>
            {nextStep && (
              <div className="mt-3">
                <p className="text-[12.5px] mb-1.5" style={{ color: 'hsl(var(--forest) / 0.65)' }}>
                  {t('faraway.stepProgress', 'Step {{current}} of {{total}}', {
                    current: STEPS.indexOf(nextStep) + 1,
                    total: STEPS.length,
                  })}
                </p>
                <Progress
                  value={((STEPS.indexOf(nextStep) + 1) / STEPS.length) * 100}
                  className="h-1 bg-[hsl(var(--forest) / 0.2)]"
                  aria-label={t('faraway.stepProgress', 'Step {{current}} of {{total}}', {
                    current: STEPS.indexOf(nextStep) + 1,
                    total: STEPS.length,
                  })}
                />
              </div>
            )}
          </div>

          <div className="space-y-3 mt-2 relative z-10">
            <AnimatePresence mode="wait">
            {nextStep === 'anchor0' && (
              <SoftTransition key="anchor0" intent="crisis">
                <div className="rounded-2xl p-4" style={card}>
                  <p className="text-[10px] font-medium mb-2" style={anchorLabelStyle}>
                    {t('faraway.anchor01Label')}
                  </p>
                  <p className="text-[14px] mb-3" style={{ color: 'hsl(var(--forest))' }}>
                    {t('faraway.anchor01Prompt')}
                  </p>
                  <input
                    autoFocus
                    value={where}
                    onChange={(e) => setWhere(e.target.value)}
                    placeholder={t('faraway.anchor01Placeholder')}
                    className="w-full bg-transparent outline-none text-[15px] italic pb-1"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: 'hsl(var(--forest))',
                      borderBottom: '1px solid hsl(var(--forest) / 0.4)',
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => markDone('anchor0')}
                  disabled={!where.trim()}
                  className="w-full py-2.5 rounded-full text-[13px] font-medium disabled:opacity-40"
                  style={{ background: 'hsl(var(--forest) / 0.22)', color: 'hsl(var(--forest))' }}
                >
                  {t('faraway.continueStep', 'Continue')}
                </button>
                <button
                  type="button"
                  onClick={() => skipStep('anchor0')}
                  className="w-full text-[12.5px] underline-offset-4 hover:underline"
                  style={{ color: 'hsl(var(--forest) / 0.65)' }}
                >
                  {t('faraway.skipStep', 'Skip this step')}
                </button>
              </SoftTransition>
            )}

            {nextStep === 'anchor1' && (
              <SoftTransition key="anchor1" intent="crisis">
                <div className="rounded-2xl p-4" style={card}>
                  <p className="text-[10px] font-medium mb-2" style={anchorLabelStyle}>
                    {t('faraway.anchor02Label')}
                  </p>
                  <p className="text-[14px] mb-2" style={{ color: 'hsl(var(--forest))' }}>
                    {t('faraway.anchor02Prompt')}
                  </p>
                  <p className="text-[13px] mb-3" style={{ color: 'hsl(var(--forest) / 0.75)' }}>
                    {t('faraway.anchor02Body')}
                  </p>
                  <input
                    autoFocus
                    value={sound}
                    onChange={(e) => setSound(e.target.value)}
                    placeholder={t('faraway.anchor02Placeholder', 'What did you notice?')}
                    className="w-full bg-transparent outline-none text-[15px] italic pb-1"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: 'hsl(var(--forest))',
                      borderBottom: '1px solid hsl(var(--forest) / 0.4)',
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => markDone('anchor1')}
                  disabled={!sound.trim()}
                  className="w-full py-2.5 rounded-full text-[13px] font-medium disabled:opacity-40"
                  style={{ background: 'hsl(var(--forest) / 0.22)', color: 'hsl(var(--forest))' }}
                >
                  {t('faraway.continueStep', 'Continue')}
                </button>
                <button
                  type="button"
                  onClick={() => skipStep('anchor1')}
                  className="w-full text-[12.5px] underline-offset-4 hover:underline"
                  style={{ color: 'hsl(var(--forest) / 0.65)' }}
                >
                  {t('faraway.skipStep', 'Skip this step')}
                </button>
              </SoftTransition>
            )}

            {nextStep === 'anchor2' && (
              <SoftTransition key="anchor2" intent="crisis">
                <div className="rounded-2xl p-4" style={card}>
                  <p className="text-[10px] font-medium mb-2" style={anchorLabelStyle}>
                    {t('faraway.anchor03Label')}
                  </p>
                  <p className="text-[14px] mb-3" style={{ color: 'hsl(var(--forest))' }}>
                    {t('faraway.anchor03Prompt')}
                  </p>
                  <input
                    autoFocus
                    value={truth}
                    onChange={(e) => setTruth(e.target.value)}
                    placeholder={t('faraway.anchor03Placeholder')}
                    className="w-full bg-transparent outline-none text-[15px] italic pb-1"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: 'hsl(var(--forest))',
                      borderBottom: '1px solid hsl(var(--forest) / 0.4)',
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={finishAnchors}
                  disabled={saving || !truth.trim()}
                  className="w-full py-2.5 rounded-full text-[13px] font-medium disabled:opacity-40"
                  style={{ background: 'hsl(var(--forest) / 0.22)', color: 'hsl(var(--forest))' }}
                >
                  {t('faraway.continueStep', 'Continue')}
                </button>
                <button
                  type="button"
                  disabled={saving} onClick={finishAnchors}
                  className="w-full text-[12.5px] underline-offset-4 hover:underline"
                  style={{ color: 'hsl(var(--forest) / 0.65)' }}
                >
                  {t('faraway.skipStep', 'Skip this step')}
                </button>
              </SoftTransition>
            )}
            </AnimatePresence>
          </div>

        </>
      ) : (
        <AnimatePresence mode="wait">
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col justify-center pt-8 text-center relative z-10">
        <p className="text-[22px] italic" style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest))' }}>
          {t('faraway.doneHeading', "You're here. That's enough for now.")}
        </p>
        <MomentReflection
          momentId="faraway"
          engaged={!!where.trim() || !!sound.trim() || !!truth.trim()}
          theraRef={[where, sound, truth].map((s) => s.trim()).filter(Boolean).join(' · ')}
          textColor="hsl(var(--forest) / 0.85)"
          pillBg="hsl(var(--forest) / 0.15)"
          pillBorder="hsl(var(--forest) / 0.35)"
          pillText="hsl(var(--forest))"
          accentColor="hsl(var(--forest))"
        />
        </SoftTransition>
        </AnimatePresence>
      )}
    </MomentChrome>
  );
}
