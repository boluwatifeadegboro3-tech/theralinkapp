import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

type Mode = 'move' | 'write' | 'underneath';

export default function Anger() {
  usePageMeta({ title: 'Anger is information. Theralink', description: '' });
  const { t } = useTranslation('moments');
  const navigate = useMomentNavigate();
  const { user } = useAuth();
  // Starts straight into the movement exercise — the one response that works
  // for almost everyone — instead of a menu the person has to decide between
  // before anything happens. Write/underneath stay one tap away as small
  // secondary links rather than a gate blocking the first action.
  const [mode, setMode] = useMomentState<Mode>('mode', 'move');
  const [seconds, setSeconds] = useState(90);
  const [vent, setVent] = useMomentState('vent', '');
  const tickRef = useRef<number | null>(null);
  const [moveDone, setMoveDone] = useState(false);
  const [moveStopped, setMoveStopped] = useState(false);
  const [writeDone, setWriteDone] = useMomentState('writeDone', false);

  // Previously this textarea's content was pure local state, discarded the
  // instant the person left this screen — never saved, never visible again,
  // same gap already fixed for the Overthinking moment's own "write it
  // down" step.
  const persistVent = async (text: string) => {
    const trimmed = text.trim();
    if (!user?.id || !trimmed) return;
    try {
      await supabase.from('user_tool_entries').insert({
        user_id: user.id,
        tool_type: 'anger_vent',
        entry_data: { thought: trimmed },
      });
    } catch { /* best-effort — never block the exercise on this */ }
  };

  const MOVE_PROMPTS = [
    t('anger.movePrompt1'), t('anger.movePrompt2'), t('anger.movePrompt3'),
    t('anger.movePrompt4'), t('anger.movePrompt5'),
  ];
  const UNDERNEATH_WORDS = [
    t('anger.underneathWord1'), t('anger.underneathWord2'), t('anger.underneathWord3'),
    t('anger.underneathWord4'), t('anger.underneathWord5'), t('anger.underneathWord6'),
  ];

  useEffect(() => {
    if (mode === 'write') setWriteDone(false);
  }, [mode]);

  useEffect(() => {
    if (mode !== 'move') return;
    setSeconds(90);
    setMoveDone(false);
    setMoveStopped(false);
    tickRef.current = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          if (tickRef.current !== null) window.clearInterval(tickRef.current);
          setMoveDone(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [mode]);

  const noiseSvg = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>`;

  const switchLinkStyle = { color: 'rgba(247,244,239,0.75)' } as const;

  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, #c4623a 0%, #a85a3e 100%)"
      labelColor="rgba(247,244,239,0.6)"
      crisisColor="rgba(247,244,239,0.7)"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `url("${noiseSvg}")`,
          backgroundSize: '200px 200px',
          opacity: 0.4,
          mixBlendMode: 'overlay',
        }}
      />

      {mode === 'move' && (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center pt-4">
          {!moveDone && !moveStopped && (
            <MomentHowTo>{t('anger.howItWorks')}</MomentHowTo>
          )}
          <p
            className="text-[18px] italic mb-6"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--cream))' }}
          >
            {moveDone ? t('anger.restBreathe') : MOVE_PROMPTS[Math.floor((90 - seconds) / 18) % MOVE_PROMPTS.length]}
          </p>
          {!moveDone && !moveStopped && (
            <div
              className="text-[64px] font-medium mb-6"
              style={{ fontFamily: "'DM Mono', monospace", color: 'hsl(var(--cream))' }}
            >
              {String(seconds).padStart(2, '0')}
            </div>
          )}
          {!moveDone && !moveStopped ? (
            <>
              <button
                type="button"
                onClick={() => setMoveStopped(true)}
                className="px-5 py-2 rounded-full text-[12px] mb-5"
                style={{
                  background: 'rgba(247,244,239,0.15)',
                  border: '1px solid rgba(247,244,239,0.3)',
                  color: 'hsl(var(--cream))',
                }}
              >
                {t('anger.stop')}
              </button>
              <div className="flex items-center justify-center gap-4 text-[12px]">
                <button type="button" onClick={() => setMode('write')} style={switchLinkStyle}>
                  {t('anger.writeTitle')}
                </button>
                <button type="button" onClick={() => setMode('underneath')} style={switchLinkStyle}>
                  {t('anger.underneathTitle')}
                </button>
              </div>
            </>
          ) : (
            <MomentReflection
              momentId="anger"
              engaged={seconds < 90}
              textColor="rgba(247,244,239,0.9)"
              pillBg="rgba(247,244,239,0.15)"
              pillBorder="rgba(247,244,239,0.35)"
              pillText="hsl(var(--cream))"
              accentColor="#5c2018"
            />
          )}
        </div>
      )}

      {mode === 'write' && (
        <div className="relative z-10 mt-3">
          <p className="text-[12px] mb-3" style={{ color: 'rgba(247,244,239,0.75)' }}>
            {t('anger.writeDisclaimer')}
          </p>
          <textarea
            value={vent}
            onChange={(e) => setVent(e.target.value)}
            placeholder={t('anger.writePlaceholder')}
            rows={10}
            className="w-full rounded-2xl p-4 outline-none resize-none"
            style={{
              background: 'rgba(247,244,239,0.95)',
              color: 'hsl(var(--ink))',
              fontFamily: "'Outfit', sans-serif",
            }}
          />
          {!writeDone ? (
            <>
              <button
                type="button"
                onClick={() => { void persistVent(vent); setWriteDone(true); }}
                className="w-full mt-3 py-3 rounded-full text-[13px] font-medium"
                style={{ background: 'hsl(var(--cream))', color: '#a85a3e' }}
              >
                {t('anger.imDone')}
              </button>
              <div className="flex items-center justify-between mt-3">
                <button
                  type="button"
                  onClick={() => { void persistVent(vent); navigate(vent.trim() ? `/thera?from=moment_anger&ref=${encodeURIComponent(vent.trim())}` : '/thera?from=moment_anger'); }}
                  className="text-[12px] underline-offset-4 hover:underline"
                  style={{ color: 'rgba(247,244,239,0.7)' }}
                >
                  {t('anger.talkToThera')}
                </button>
                <button
                  type="button"
                  onClick={() => { void persistVent(vent); setMode('underneath'); }}
                  className="text-[12px]"
                  style={{ color: 'rgba(247,244,239,0.85)' }}
                >
                  {t('anger.whatsUnderneathArrow')}
                </button>
              </div>
            </>
          ) : (
            <div className="mt-6">
              <MomentReflection
                momentId="anger"
                engaged={!!vent.trim()}
                textColor="rgba(247,244,239,0.9)"
                pillBg="rgba(247,244,239,0.15)"
                pillBorder="rgba(247,244,239,0.35)"
                pillText="hsl(var(--cream))"
                accentColor="#5c2018"
              />
            </div>
          )}
        </div>
      )}

      {mode === 'underneath' && (
        <div className="relative z-10 mt-3">
          <p
            className="text-[20px] italic mb-3"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--cream))' }}
          >
            {t('anger.underneathHeading')}
          </p>
          <div className="space-y-2">
            {UNDERNEATH_WORDS.map((w) => (
              <div
                key={w}
                className="px-4 py-3 rounded-2xl"
                style={{
                  background: 'rgba(247,244,239,0.12)',
                  border: '1px solid rgba(247,244,239,0.2)',
                  color: 'hsl(var(--cream))',
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: '16px',
                }}
              >
                {w}
              </div>
            ))}
          </div>
          <p
            className="text-[12px] mt-4 italic text-center"
            style={{ color: 'rgba(247,244,239,0.7)', fontFamily: "'Cormorant Garamond', serif" }}
          >
            {t('anger.namingEnough')}
          </p>
          <MomentReflection
            momentId="anger"
            textColor="rgba(247,244,239,0.9)"
            pillBg="rgba(247,244,239,0.15)"
            pillBorder="rgba(247,244,239,0.35)"
            pillText="hsl(var(--cream))"
            accentColor="#5c2018"
          />
        </div>
      )}
    </MomentChrome>
  );
}
