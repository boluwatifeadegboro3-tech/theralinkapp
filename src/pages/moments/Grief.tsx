import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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
  usePageMeta({ title: 'Grief comes in waves. Theralink', description: '' });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const [searchParams] = useSearchParams();
  // Coming back from the journal this moment opened goes straight to "how are you now".
  const [checkingIn, setCheckingIn] = useMomentState('checkingIn', () => searchParams.get('reflect') === '1');
  const returnParams = new URLSearchParams(searchParams);
  returnParams.set('reflect', '1');
  const back = `&returnTo=${encodeURIComponent(`/moments/grief?${returnParams}`)}`;
  useEffect(() => {
    if (searchParams.get('reflect') === '1') setCheckingIn(true);
  }, [searchParams, setCheckingIn]);

  return (
    <MomentChrome
      background="linear-gradient(180deg, hsl(var(--cream)) 0%, hsl(var(--sage-pale)) 100%)"
      labelColor="hsl(var(--sage) / 0.6)"
    >
      {/* Gold radial glow upper-right */}
      <div
        className="absolute top-0 right-0 w-[320px] h-[280px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at top right, rgba(212,184,122,0.45) 0%, rgba(212,184,122,0) 70%)',
        }}
      />

      {/* Candle */}
      <div className="absolute top-20 right-7 z-20 pointer-events-none">
        <style>{`
          @keyframes tl-flicker {
            0%, 100% { transform: scaleY(1) translateX(0); opacity: 0.95; filter: blur(0.4px); }
            18% { transform: scaleY(1.1) translateX(-0.4px); opacity: 1; filter: blur(0.3px); }
            35% { transform: scaleY(0.92) translateX(0.5px); opacity: 0.85; filter: blur(0.6px); }
            52% { transform: scaleY(1.05) translateX(0.2px); opacity: 1; filter: blur(0.4px); }
            72% { transform: scaleY(0.96) translateX(-0.3px); opacity: 0.9; filter: blur(0.5px); }
          }
        `}</style>
        <div className="flex flex-col items-center">
          <div
            style={{
              width: 9,
              height: 14,
              borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
              background: 'radial-gradient(circle at 50% 65%, #d4b87a 0%, #c4623a 80%)',
              boxShadow: '0 0 12px 2px rgba(212,184,122,0.5)',
              transformOrigin: '50% 100%',
              animation: 'tl-flicker 2.8s ease-in-out infinite',
            }}
          />
          <div
            style={{
              width: 1.5,
              height: 2,
              background: 'hsl(var(--ink-soft))',
              opacity: 0.5,
            }}
          />
          <div
            style={{
              width: 3,
              height: 22,
              background: 'linear-gradient(180deg, hsl(var(--cream-deep)) 0%, #d8d2c4 100%)',
              borderRadius: 1,
            }}
          />
        </div>
      </div>

      <div className="pt-4 pb-3 relative z-10 pr-16">
        <h1
          className="text-[28px] italic font-medium leading-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--forest))' }}
        >
          {t('grief.heading')}
        </h1>
        <p className="text-[13px] mt-2" style={{ color: 'hsl(var(--ink-soft))' }}>
          {t('grief.subtitle')}
        </p>
        <p
          className="text-[14px] mt-5 italic"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--sage))' }}
        >
          {t('grief.quote')}
        </p>
        <MomentHowTo>{t('grief.howItWorks')}</MomentHowTo>
      </div>

      {/* Breathing with the wave needs no decision and no words, so it's the
          one default action — not an equal third of a menu the person has
          to choose between before anything happens, same "one guided
          default + small secondary links" pattern as Anger/Overthinking/
          Overwhelmed. Memory and letter stay one tap away as text links,
          not gone, and (like the primary action) never disappear if the
          person comes back here afterwards — see the note below on
          `checkingIn` for why that used to happen. */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => navigate(`/moments/spiralling?${back.slice(1)}`)}
          className="w-full text-left rounded-2xl p-4 bg-card"
          style={{ border: '1px solid hsl(var(--sage) / 0.18)' }}
        >
          <p
            className="text-[16px] font-medium mb-1"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--forest))' }}
          >
            {t('grief.breatheTitle')}
          </p>
          <p className="text-[12px]" style={{ color: 'hsl(var(--ink-soft))' }}>
            {t('grief.breatheBody')}
          </p>
        </button>
        <div className="flex items-center justify-center gap-5 mt-3">
          <button
            type="button"
            onClick={() => navigate(`/journal/new?prompt=A%20memory%20I%20want%20to%20be%20with${back}`)}
            className="text-[12.5px] underline-offset-4 hover:underline"
            style={{ color: 'hsl(var(--ink-muted))' }}
          >
            {t('grief.memoryTitle')}
          </button>
          <button
            type="button"
            onClick={() => navigate(`/journal/new?prompt=Unsent%20letter${back}`)}
            className="text-[12.5px] underline-offset-4 hover:underline"
            style={{ color: 'hsl(var(--ink-muted))' }}
          >
            {t('grief.letterTitle')}
          </button>
        </div>
      </div>

      {/* checkingIn: coming back here from the primary action or either
          secondary link used to force straight into the closing check-in,
          replacing the options above entirely — so trying a second thing
          after the first had no way back. The options above now always
          stay up; the check-in appears alongside them, not in place of
          them, and only once it's actually been asked for. */}
      {!checkingIn ? (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setCheckingIn(true)}
            className="w-full px-5 py-3.5 rounded-full text-[14px] font-medium"
            style={{ background: 'hsl(var(--sage))', color: 'hsl(var(--cream))' }}
          >
            {t('grief.checkInCta')}
          </button>
          <div className="flex items-center justify-center mt-3">
            <button
              type="button"
              onClick={() => navigate('/thera?from=moment_grief')}
              className="text-[13px] underline-offset-4 hover:underline"
              style={{ color: 'hsl(var(--ink-muted))' }}
            >
              {t('grief.talkToThera')}
            </button>
          </div>
          <p
            className="text-center text-[12px] italic mt-4"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--ink-muted))' }}
          >
            {t('grief.footer')}
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <MomentReflection
            momentId="grief"
            textColor="hsl(var(--ink-soft))"
            pillBg="hsl(var(--sage) / 0.08)"
            pillBorder="hsl(var(--sage) / 0.22)"
            pillText="hsl(var(--forest))"
            accentColor="hsl(var(--sage))"
          />
        </div>
      )}
    </MomentChrome>
  );
}
