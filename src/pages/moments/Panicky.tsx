import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Droplets, Footprints, Wind } from 'lucide-react';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useResumableStep } from '@/hooks/useResumableStep';

const CREAM = '#e8f4f1';
const SOFT = 'rgba(232,244,241,0.62)';

/** 07 · My body feels panicky — deep teal, pulse rings, body before cognition. */
export default function Panicky() {
  usePageMeta({ title: 'Body feels panicky. Theralink', description: '' });
  const { t } = useTranslation('moments');
  const navigate = useNavigate();
  const [done, setDone] = useState(false);
  const [stage, setStage] = useResumableStep('panicky', 'Body feels panicky', '/moments/panicky', 3, done);
  const [breathIn, setBreathIn] = useState(true);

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
    background: 'rgba(232,244,241,0.1)',
    border: '1px solid rgba(232,244,241,0.24)',
    color: CREAM,
  };

  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, #08302e 0%, #0f4541 55%, #0a3330 100%)"
    >
      {/* Pulse rings — the racing heart, mirrored */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-0" aria-hidden>
        {[0, 1].map((i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              width: 220,
              height: 220,
              border: '1px solid rgba(120,200,186,0.22)',
              animation: `theralink-pulse 3.4s ease-out ${i * 1.7}s infinite`,
            }}
          />
        ))}
        <style>{`@keyframes theralink-pulse{0%{transform:scale(.5);opacity:.55}100%{transform:scale(1.9);opacity:0}}`}</style>
      </div>

      {!done ? (
        <div className="pt-4">
          <h1 className="text-[26px] leading-tight" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            {t('panicky.headingPlain')} <em>{t('panicky.headingEmphasis')}</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('panicky.subtitle')}
          </p>
          <p
            className="text-[14px] italic mt-5 mb-6"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(232,244,241,0.82)' }}
          >
            “{t('panicky.quote')}”
          </p>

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
                    background: current ? 'rgba(232,244,241,0.14)' : 'rgba(232,244,241,0.05)',
                    border: `1px solid ${current ? 'rgba(232,244,241,0.3)' : 'rgba(232,244,241,0.12)'}`,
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
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(232,244,241,0.88)' }}
          >
            “{t('panicky.closingQuote')}”
          </p>

          <div className="flex items-center justify-center gap-3 mt-5">
            <button type="button" onClick={() => navigate('/thera?from=moment_panicky')} className="px-5 py-2.5 rounded-full text-[13px]" style={pill}>
              {t('panicky.talkToThera')}
            </button>
            <button type="button" onClick={() => navigate('/moments/ground')} className="px-5 py-2.5 rounded-full text-[13px]" style={pill}>
              {t('panicky.needGrounding')}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-[22px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            {t('panicky.done')}
          </p>
          <MomentReflection
            momentId="panicky"
            pillBg="rgba(232,244,241,0.08)"
            pillBorder="rgba(232,244,241,0.22)"
            pillText={CREAM}
            accentColor="#1d6f66"
          />
        </div>
      )}
    </MomentChrome>
  );
}
