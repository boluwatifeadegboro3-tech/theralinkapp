import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { momentImageForPath } from '@/lib/momentImages';
import { ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useMomentClose } from '@/hooks/useMomentClose';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';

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
  const { pathname } = useLocation();
  const photo = momentImageForPath(pathname);

  return (
    <div
      className="relative flex min-h-[100dvh] flex-col overflow-x-hidden bg-background text-foreground"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <div className="relative z-10 flex shrink-0 items-center justify-between px-4 pt-5 pb-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => close()}
          aria-label={t('chrome.backAria', t('chrome.closeAria'))}
          className="h-11 w-11 text-foreground/80 hover:bg-muted hover:text-foreground"
        >
          <ChevronLeft className="h-6 w-6" strokeWidth={1.6} />
        </Button>
        <span className="text-[12px] font-semibold uppercase tracking-[0.22em] text-forest">
          {t('chrome.label')}
        </span>
        <span className="h-11 w-11" aria-hidden="true" />
      </div>

      <motion.main
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="moment-content relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-6 md:max-w-none md:px-10 lg:px-12 text-center [&_h1]:text-[32px] [&_h1]:leading-[1.15] [&_h1]:text-forest"
      >
        {photo && (
          <div className="relative mb-5 h-24 w-full shrink-0 overflow-hidden rounded-2xl sm:h-28 md:h-36" aria-hidden="true">
            <motion.img
              src={photo}
              alt=""
              width={800}
              height={600}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover"
              initial={reduce ? false : { scale: 1.08 }}
              animate={reduce ? undefined : { scale: [1.08, 1.0, 1.08] }}
              transition={{ duration: 24, ease: 'easeInOut', repeat: Infinity }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/40" />
          </div>
        )}
        {children}
      </motion.main>

      <div className="relative z-10 mx-auto w-full max-w-md md:max-w-none shrink-0 px-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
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
