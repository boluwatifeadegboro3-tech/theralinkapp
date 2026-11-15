import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const ROUNDS = 3;
const IN_MS = 4000;
const OUT_MS = 6000;

interface Props {
  onDone: () => void;
  textColor?: string;
  accentColor?: string;
}

/**
 * Three slow breaths (4 in, 6 out) with a soft animated circle, offered
 * after writing so a Moment always ends with the body settling, not just
 * words on a page. Skippable at any point.
 */
export function SettleBreath({ onDone, textColor = 'rgba(42,38,32,0.7)', accentColor = 'hsl(var(--sage))' }: Props) {
  const { t } = useTranslation('moments');
  const reduce = useReducedMotion();
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'in' | 'out'>('in');
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const id = window.setTimeout(() => {
      if (phase === 'in') { setPhase('out'); return; }
      if (round + 1 >= ROUNDS) { setFinished(true); return; }
      setRound(round + 1);
      setPhase('in');
    }, phase === 'in' ? IN_MS : OUT_MS);
    return () => window.clearTimeout(id);
  }, [phase, round, finished]);

  return (
    <div className="mt-10 mb-2 flex flex-col items-center text-center animate-in fade-in duration-700" aria-live="polite">
      <p className="text-[15px] italic mb-6" style={{ fontFamily: 'var(--font-display)', color: textColor }}>
        {finished
          ? t('settle.after', 'Notice that. Your body is a little slower now.')
          : t('settle.intro', 'Before you go, three slow breaths with the circle.')}
      </p>
      <div className="relative h-36 w-36 flex items-center justify-center" aria-hidden="true">
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ background: accentColor, opacity: 0.18 }}
          animate={reduce ? undefined : { scale: finished ? 0.8 : phase === 'in' ? 1 : 0.55 }}
          initial={{ scale: 0.55 }}
          transition={{ duration: (phase === 'in' ? IN_MS : OUT_MS) / 1000, ease: 'easeInOut' }}
        />
        <motion.span
          className="absolute rounded-full"
          style={{ inset: '28%', background: accentColor, opacity: 0.45 }}
          animate={reduce ? undefined : { scale: finished ? 0.9 : phase === 'in' ? 1.25 : 0.8 }}
          transition={{ duration: (phase === 'in' ? IN_MS : OUT_MS) / 1000, ease: 'easeInOut' }}
        />
      </div>
      {!finished && (
        <p className="mt-5 text-[14px]" style={{ color: textColor }}>
          {phase === 'in' ? t('settle.in', 'Breathe in…') : t('settle.out', 'and slowly out')}
          <span className="block text-[11px] mt-1 opacity-70">
            {t('settle.count', 'Breath {{n}} of {{total}}', { n: round + 1, total: ROUNDS })}
          </span>
        </p>
      )}
      <button
        type="button"
        onClick={onDone}
        className="mt-5 rounded-full px-5 py-2 text-[13px]"
        style={{ border: `1px solid ${accentColor}`, color: textColor }}
      >
        {finished ? t('settle.continue', 'Continue') : t('settle.skip', 'Skip breathing')}
      </button>
    </div>
  );
}
