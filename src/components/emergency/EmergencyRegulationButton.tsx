import { useState, useEffect, useRef } from 'react';
import theralinkLogo from "@/assets/theralink-logo.webp";
import { SpiralSessionModal } from './spiral-v2';
import { useTranslation } from 'react-i18next';

export function EmergencyRegulationButton() {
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
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsCollapsed(currentScrollY > lastScrollY.current && currentScrollY > 50);
      lastScrollY.current = currentScrollY;
      resetIdleTimer();
    };

    resetIdleTimer();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
