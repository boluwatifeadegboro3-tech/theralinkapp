import { useState, useEffect, useRef } from 'react';
import theralinkLogo from "@/assets/theralink-logo.webp";
import { SpiralSessionModal } from './spiral-v2';
import { useTranslation } from 'react-i18next';

interface EmergencyRegulationButtonProps {
  variant?: 'floating' | 'inline';
}

export function EmergencyRegulationButton({ variant = 'floating' }: EmergencyRegulationButtonProps) {
  const { t } = useTranslation('emergency');
  const [open, setOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);
  const lastScrollY = useRef(0);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetIdleTimer = () => {
    setIsPulsing(false);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setIsPulsing(true), 8000);
  };

  useEffect(() => {
    if (variant !== 'floating') return;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsCollapsed(currentScrollY > lastScrollY.current && currentScrollY > 50);
      lastScrollY.current = currentScrollY;
      resetIdleTimer();
    };

    // eslint-disable-next-line react-hooks/set-state-in-effect -- priming the idle-pulse timer before attaching the scroll listener below; part of subscribing to the window scroll external system
    resetIdleTimer();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  if (variant === 'inline') {
    return (
      <>
        <button
          onClick={() => setOpen(true)}
          className="w-full flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3 px-5 text-sm font-semibold shadow-md hover:bg-primary/90 hover:shadow-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label={t('spiraling.button')}
        >
          <img
            src={theralinkLogo}
            alt=""
            width={24}
            height={24}
            decoding="async"
            loading="lazy"
            className="h-6 w-auto shrink-0 brightness-0 invert"
            aria-hidden="true"
          />
          <span>{t('spiraling.button')}</span>
        </button>
        <SpiralSessionModal open={open} onOpenChange={setOpen} />
      </>
    );
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={[
          'fixed bottom-[8rem] left-4 z-50 flex items-center rounded-full transition-all duration-300 md:bottom-6 md:left-auto md:right-6',
          'text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          isCollapsed
            ? 'p-1.5 justify-center bg-primary/90 shadow-md'
            : 'gap-2 px-4 py-2.5 bg-primary shadow-lg hover:shadow-xl hover:scale-105',
          isPulsing && !isCollapsed ? 'animate-pulse-gentle' : '',
        ].join(' ')}
        aria-label={t('spiraling.button')}
      >
        <img src={theralinkLogo} alt="" width={40} height={40} decoding="async" loading="lazy" className={`w-auto shrink-0 brightness-0 invert drop-shadow-lg transition-all duration-300 ${isCollapsed ? 'h-10' : 'h-6'}`} aria-hidden="true" />
        <span
          className={[
            'text-sm font-semibold overflow-hidden whitespace-nowrap transition-all duration-300',
            isCollapsed ? 'max-w-0 opacity-0' : 'max-w-[8rem] opacity-100',
          ].join(' ')}
          aria-hidden={isCollapsed}
        >
          {t('spiraling.button')}
        </span>
      </button>

      <SpiralSessionModal open={open} onOpenChange={setOpen} />
    </>
  );
}
