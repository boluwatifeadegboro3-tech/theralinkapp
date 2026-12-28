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
  /** Title, small line and step dots shown on the photo at the top. */
  hero?: { title: ReactNode; kicker?: string; step?: number; total?: number; compact?: boolean };
  /** Hide the bottom urgent-help link when the screen already shows a safety row with the same link. */
  hideCrisisLink?: boolean;
  /** Make the urgent-help link stand out, for someone who feels worse. */
  strongCrisisLink?: boolean;
}

/**
 * Shared frame for every Right Now screen, matching the approved design:
 * cream page, back chevron, "RIGHT NOW" label, a calm closing card and an
 * always-visible urgent-help link.
 */
export function MomentChrome({ children, hero, hideCrisisLink = false, strongCrisisLink = false }: MomentChromeProps) {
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
      <div className={`${hero ? 'on-photo ' : ''}relative w-full shrink-0 overflow-hidden transition-[height] duration-500 ${hero?.compact ? 'h-[92px]' : hero ? 'h-[300px] sm:h-[340px]' : 'h-[200px] sm:h-[240px]'}`}>
        {photo && (
          <motion.img
            src={photo}
            alt=""
            width={800}
            height={600}
            decoding="async"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
            initial={reduce ? false : { scale: 1.06 }}
            animate={reduce ? undefined : { scale: [1.06, 1.0, 1.06] }}
            transition={{ duration: 24, ease: 'easeInOut', repeat: Infinity }}
          />
        )}
        <span className={`absolute inset-0 ${hero?.compact ? 'bg-foreground/60' : hero ? 'bg-gradient-to-t from-foreground/85 via-foreground/30 to-foreground/10' : 'bg-gradient-to-b from-foreground/20 via-transparent to-background'}`} aria-hidden="true" />
        <div className={`absolute inset-x-0 top-0 z-10 flex items-center px-3.5 ${hero?.compact ? 'pt-6 pr-5' : 'justify-between pt-3.5'}`}>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => close()}
            aria-label={t('chrome.backAria', t('chrome.closeAria'))}
            className="h-10 w-10 rounded-full bg-card/90 text-foreground hover:bg-card"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
          </Button>
          {hero?.compact ? (
            <div className="ml-3 min-w-0 flex-1 text-left text-background">
              {hero.kicker && <p className="truncate text-[12px] opacity-90">{hero.kicker}</p>}
              {hero.total && hero.total > 1 && (
                <span className="mt-2 flex gap-1" aria-hidden="true">
                  {Array.from({ length: hero.total }, (_, i) => (
                    <span key={i} className={`h-1 flex-1 rounded-full ${i < (hero.step ?? 0) ? 'bg-background' : 'bg-background/35'}`} />
                  ))}
                </span>
              )}
            </div>
          ) : hero?.total && hero.total > 1 && (
            <span className="flex gap-1.5" aria-hidden="true">
              {Array.from({ length: hero.total }, (_, i) => (
                <span key={i} className={`h-1 w-5 rounded-full ${i < (hero.step ?? 0) ? 'bg-background' : 'bg-background/40'}`} />
              ))}
            </span>
          )}
        </div>
        {hero && (
          <div className={hero.compact ? 'sr-only' : 'absolute inset-x-0 bottom-0 z-10 mx-auto max-w-md px-5 pb-5 text-left text-background md:max-w-2xl'}>
            {hero.kicker && !hero.compact && <p className="text-[13px] opacity-90">{hero.kicker}</p>}
            <h1 className="mt-1.5 font-display text-[30px] leading-[1.12] [&_em]:italic">{hero.title}</h1>
            {hero.step && hero.total && <p className="sr-only">{t('chrome.stepOf', { n: hero.step, current: hero.step, total: hero.total, defaultValue: 'Step {{n}} of {{total}}' })}</p>}
          </div>
        )}
      </div>

      <motion.main
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`moment-content relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-6 ${hero ? 'pt-4' : '-mt-6'} md:max-w-none md:px-10 lg:px-12 text-center [&_h1]:text-[32px] [&_h1]:leading-[1.15] [&_h1]:text-forest`}
      >
        {children}
      </motion.main>

      <div className="relative z-10 mx-auto w-full max-w-md md:max-w-none shrink-0 px-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {!hideCrisisLink && <div className="pt-2 text-center">
          <Link
            to="/get-help"
            className={`inline-block py-2 underline-offset-4 hover:underline ${strongCrisisLink ? 'text-[16px] font-semibold text-destructive' : 'text-xs tracking-wide text-muted-foreground hover:text-foreground'}`}
          >
            {t('chrome.crisisLink')}
          </Link>
        </div>}
      </div>
    </div>
  );
}
