import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Leaf } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useMomentClose } from '@/hooks/useMomentClose';
import { motion, useReducedMotion } from 'framer-motion';

interface MomentChromeProps {
  children: ReactNode;
  /** Kept for older call sites; every Right Now screen now shares the cream look. */
  darkText?: boolean;
  /** Kept for older call sites; ignored so every screen matches. */
  background?: string;
  labelColor?: string;
  crisisColor?: string;
}

/**
 * Shared frame for every Right Now screen, matching the approved design:
 * cream page, back chevron, "RIGHT NOW" label, a calm closing card and an
 * always-visible urgent-help link.
 */
export function MomentChrome({ children }: MomentChromeProps) {
  const { t } = useTranslation('moments');
  const { close } = useMomentClose();
  const reduce = useReducedMotion();

  return (
    <div
      className="relative flex min-h-[100dvh] flex-col overflow-x-hidden bg-background text-foreground"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <div className="relative z-10 flex shrink-0 items-center justify-between px-4 pt-5 pb-1">
        <button
          type="button"
          onClick={() => close()}
          aria-label={t('chrome.backAria', t('chrome.closeAria'))}
          className="flex h-11 w-11 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronLeft className="h-6 w-6" strokeWidth={1.6} />
        </button>
        <span className="text-[12px] font-semibold uppercase tracking-[0.22em] text-forest">
          {t('chrome.label')}
        </span>
        <span className="h-11 w-11" aria-hidden="true" />
      </div>

      <motion.main
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-6 text-center [&_h1]:text-[32px] [&_h1]:leading-[1.15] [&_h1]:text-forest"
      >
        {children}
      </motion.main>

      <div className="relative z-10 mx-auto w-full max-w-md shrink-0 px-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-4 rounded-2xl bg-muted/70 px-5 py-4 text-left">
          <Leaf className="h-7 w-7 shrink-0 text-forest" strokeWidth={1.3} aria-hidden="true" />
          <p className="text-[15px] leading-snug text-forest">
            {t('chrome.quoteLine1')}
            <br />
            <span className="text-foreground/75">{t('chrome.quoteLine2')}</span>
          </p>
        </div>
        <div className="pt-2 text-center">
          <Link
            to="/get-help"
            className="inline-block py-2 text-xs tracking-wide text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {t('chrome.crisisLink')}
          </Link>
        </div>
      </div>
    </div>
  );
}
