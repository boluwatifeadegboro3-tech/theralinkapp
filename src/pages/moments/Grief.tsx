import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * Grief — the candle is the experience. Breathing with the wave is the one
 * default action (no decision needed); the memory prompt and the letter
 * stay one tap away as secondary links rather than equal alternatives in a
 * menu. All three navigate straight to a real, full-size composer/moment
 * (journal entry or the Spiralling breathing flow), not a sub-step of this
 * page — so completion here is never tracked or required, by design. The
 * closing check-in is offered, never forced, so the "allowed to sit and do
 * nothing" design is unchanged for anyone who doesn't want it.
 */
export default function Grief() {
  usePageMeta({
    title: 'Grief comes in waves',
    description:
      'Space to sit with grief at your own pace: hold a memory, write a private unsent letter, or take 90 seconds of slow breath.',
  });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const [searchParams] = useSearchParams();
  // Coming back from the journal this moment opened goes straight to "how are you now".
  const [checkingIn, setCheckingIn] = useMomentState('checkingIn', () => searchParams.get('reflect') === '1');
  const [engaged, setEngaged] = useMomentState('engaged', () => searchParams.get('reflect') === '1');
  const returnParams = new URLSearchParams(searchParams);
  returnParams.set('reflect', '1');
  const back = `&returnTo=${encodeURIComponent(`/moments/grief?${returnParams}`)}`;
  useEffect(() => {
    if (searchParams.get('reflect') === '1') { setCheckingIn(true); setEngaged(true); }
  }, [searchParams, setCheckingIn]);
  const [griefStep, setGriefStep] = useMomentState('griefStep', 0);
  const griefSteps = [
    { title: t('grief.breatheTitle'), body: t('grief.breatheBody'), to: `/moments/spiralling?${back.slice(1)}` },
    { title: t('grief.memoryTitle'), body: t('grief.memoryBody'), to: `/journal/new?prompt=A%20memory%20I%20want%20to%20be%20with${back}` },
    { title: t('grief.letterTitle'), body: t('grief.letterBody'), to: `/journal/new?prompt=Unsent%20letter${back}` },
  ];

  return (
    <MomentChrome
      hero={{
        title: t('grief.heading'),
        kicker: t('grief.kicker', 'Grief · 3 small things'),
        step: Math.min(griefStep + 1, griefSteps.length),
        total: griefSteps.length,
      }}
    >
      {/* Breathing with the wave needs no decision and no words, so it's the
          one default action — not an equal third of a menu the person has
          to choose between before anything happens, same "one guided
          default + small secondary links" pattern as Anger/Overthinking/
          Overwhelmed. Memory and letter stay one tap away as text links,
          not gone, and (like the primary action) never disappear if the
          person comes back here afterwards — see the note below on
          `checkingIn` for why that used to happen. */}
      {/* One step at a time: breathe → memory → letter. Opening a step
          advances the marker first, so coming back lands on the next one. */}
      <AnimatePresence mode="wait">
      {!checkingIn && griefStep < griefSteps.length && (
        <SoftTransition key={griefStep} intent="crisis" className="mt-4">
          <button
            type="button"
            onClick={() => { const s = griefSteps[griefStep]; setGriefStep(griefStep + 1); navigate(s.to); }}
            className="w-full text-left rounded-2xl p-4 bg-card"
            style={{ border: '1px solid hsl(var(--sage) / 0.18)' }}
          >
            <p
              className="text-[16px] font-medium mb-1"
              style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest))' }}
            >
              {griefSteps[griefStep].title}
            </p>
            {griefSteps[griefStep].body && (
              <p className="text-[12px]" style={{ color: 'hsl(var(--ink-soft))' }}>
                {griefSteps[griefStep].body}
              </p>
            )}
          </button>
          <div className="flex justify-center mt-3">
            <button
              type="button"
              onClick={() => setGriefStep(griefStep + 1)}
              className="text-[12.5px] underline-offset-4 hover:underline"
              style={{ color: 'hsl(var(--ink-muted))' }}
            >
              {t('grief.skipStep', 'Skip this step')}
            </button>
          </div>
        </SoftTransition>
      )}
      </AnimatePresence>

      {/* checkingIn: coming back here from the primary action or either
          secondary link used to force straight into the closing check-in,
          replacing the options above entirely — so trying a second thing
          after the first had no way back. The options above now always
          stay up; the check-in appears alongside them, not in place of
          them, and only once it's actually been asked for. */}
      <AnimatePresence mode="wait">
      {!checkingIn ? (
        <SoftTransition key="cta" intent="crisis" className="mt-8">
          <button
            type="button"
            onClick={() => setCheckingIn(true)}
            className="w-full px-5 py-3.5 rounded-full text-[14px] font-medium"
            style={{ background: 'hsl(var(--sage))', color: 'hsl(var(--cream))' }}
          >
            {t('grief.checkInCta')}
          </button>
          <p
            className="text-center text-[12px] italic mt-4"
            style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--ink-muted))' }}
          >
            {t('grief.footer')}
          </p>
        </SoftTransition>
      ) : (
        <SoftTransition key="checkingIn" intent="crisis" className="mt-6">
          <MomentReflection
            settleFirst
            momentId="grief"
            engaged={engaged}
            textColor="hsl(var(--ink-soft))"
            pillBg="hsl(var(--sage) / 0.08)"
            pillBorder="hsl(var(--sage) / 0.22)"
            pillText="hsl(var(--forest))"
            accentColor="hsl(var(--sage))"
          />
        </SoftTransition>
      )}
      </AnimatePresence>
    </MomentChrome>
  );
}
