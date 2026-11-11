import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useMomentClose } from '@/hooks/useMomentClose';
import { motion, useReducedMotion } from 'framer-motion';

interface MomentChromeProps {
  children: ReactNode;
  /** When true, close/crisis text uses cream tone (for dark backgrounds). */
  darkText?: boolean;
  /** Background style — either a CSS gradient string or solid color. */
  background: string;
  /** Optional ink color override for the moment label. */
  labelColor?: string;
  /** Optional crisis-link color override. */
  crisisColor?: string;
}

/**
 * Shared frame for every Moment screen.
 * - top-left × close → /dashboard
 * - top-centre "MOMENT" caps label
 * - bottom soft "In crisis. get help now" link → /get-help
 *
 * Each Moment owns its own background, palette and tool. The chrome stays
 * intentionally minimal so it never competes with the moment itself.
 */
export function MomentChrome({
  children,
  darkText = false,
  background,
  labelColor,
  crisisColor,
}: MomentChromeProps) {
  const { t } = useTranslation('moments');
  const { close } = useMomentClose();
  const reduce = useReducedMotion();
  const muted = darkText ? 'rgba(247,244,239,0.55)' : 'rgba(42,38,32,0.45)';
  const labelTone = labelColor ?? muted;
  const crisisTone = crisisColor ?? (darkText ? 'rgba(247,244,239,0.72)' : 'rgba(42,38,32,0.68)');

  return (
    <div
      style={{
        background,
        color: darkText ? 'hsl(var(--cream))' : 'hsl(var(--ink))',
        fontFamily: "var(--font-sans)",
        minHeight: '100dvh',
      }}
      className="flex flex-col relative overflow-x-hidden"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 pt-5 pb-2 shrink-0 relative z-10">
        <button
          type="button"
          onClick={() => close()}
          aria-label={t('chrome.closeAria')}
          className="w-11 h-11 rounded-full flex items-center justify-center transition-[opacity,background-color] duration-200 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
          style={{ color: darkText ? 'rgba(247,244,239,0.85)' : 'rgba(42,38,32,0.7)', background: darkText ? 'rgba(247,244,239,0.08)' : 'rgba(42,38,32,0.05)' }}
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={1.6} />
        </button>
        <span
          className="text-[11px] uppercase font-semibold"
          style={{ letterSpacing: '2.5px', color: labelTone }}
        >
          {t('chrome.rightNow', 'Right now')}
        </span>
        <span className="w-11 h-11" />
      </div>

      {/* Body */}
      <motion.main
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1 flex flex-col w-full max-w-md mx-auto px-6 pb-8 relative z-10"
      >
        {children}
      </motion.main>

      {/* Crisis link */}
      <div className="shrink-0 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] text-center pointer-events-none relative z-20">
        <Link
          to="/get-help"
          className="pointer-events-auto inline-block py-2 text-xs tracking-wide underline-offset-4 hover:underline transition-opacity"
          style={{ color: crisisTone, letterSpacing: '0.5px' }}
        >
          {t('chrome.crisisLink')}
        </Link>
      </div>
    </div>
  );
}
