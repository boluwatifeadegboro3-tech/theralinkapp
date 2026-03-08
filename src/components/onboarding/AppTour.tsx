import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createPortal } from 'react-dom';

const TOUR_KEY = 'theralink_tour_completed';
const TOUR_PENDING_KEY = 'theralink_tour_pending';

interface TourStep {
  targetId: string;
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'left' | 'right';
}

const TOUR_STEPS: TourStep[] = [
  {
    targetId: 'main-content',
    title: 'Welcome to your Dashboard',
    description: 'This is your home base — everything you need is right here.',
    position: 'bottom',
  },
  {
    targetId: 'quick-action-hub',
    title: 'Daily Check-in',
    description: 'Log how you\'re feeling each day. It only takes a moment.',
    position: 'bottom',
  },
  {
    targetId: 'quote',
    title: 'Your Daily Quote',
    description: 'A personalised thought to start your day, based on your journey.',
    position: 'bottom',
  },
  {
    targetId: 'nav-thera',
    title: 'Talk to Thera',
    description: 'Your AI companion — available 24/7 for support and guidance.',
    position: 'top',
  },
  {
    targetId: 'nav-skills',
    title: 'Skills & Grounding',
    description: 'Practical tools for when you need to calm down or refocus.',
    position: 'top',
  },
  {
    targetId: 'nav-journal',
    title: 'Journal',
    description: 'Write freely and privately. Reflect on your thoughts.',
    position: 'top',
  },
  {
    targetId: 'nav-circles',
    title: 'Circles',
    description: 'Join group support sessions with others on a similar path.',
    position: 'top',
  },
];

export function AppTour() {
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const rafRef = useRef<number>();

  useEffect(() => {
    const done = localStorage.getItem(TOUR_KEY);
    if (done) return;

    const pending = localStorage.getItem(TOUR_PENDING_KEY);
    if (pending === 'true') {
      // User clicked "Explore Features" — start tour immediately and clear flag
      localStorage.removeItem(TOUR_PENDING_KEY);
      const t = setTimeout(() => setActive(true), 800);
      return () => clearTimeout(t);
    }
  }, []);

  const updateRect = useCallback(() => {
    const el = document.getElementById(TOUR_STEPS[step]?.targetId);
    if (el) {
      setRect(el.getBoundingClientRect());
    } else {
      setRect(null);
    }
  }, [step]);

  useEffect(() => {
    if (!active) return;
    updateRect();
    const onScroll = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updateRect);
    };
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, updateRect]);

  const dismiss = useCallback(() => {
    localStorage.setItem(TOUR_KEY, 'true');
    setActive(false);
  }, []);

  // Allow ESC key to cancel tour
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismiss(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, dismiss]);

  const next = useCallback(() => {
    if (step < TOUR_STEPS.length - 1) {
      setStep(s => s + 1);
      // Scroll target into view
      const nextEl = document.getElementById(TOUR_STEPS[step + 1]?.targetId);
      nextEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      dismiss();
    }
  }, [step, dismiss]);

  const prev = useCallback(() => {
    if (step > 0) {
      setStep(s => s - 1);
      const prevEl = document.getElementById(TOUR_STEPS[step - 1]?.targetId);
      prevEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [step]);

  if (!active) return null;

  const currentStep = TOUR_STEPS[step];
  const padding = 8;

  // Tooltip position — clamp left so it never overflows viewport on narrow screens
  const TOOLTIP_WIDTH = 288; // w-72
  const TOOLTIP_MARGIN = 16;
  const clampLeft = (rawLeft: number) =>
    Math.min(
      Math.max(rawLeft, TOOLTIP_WIDTH / 2 + TOOLTIP_MARGIN),
      window.innerWidth - TOOLTIP_WIDTH / 2 - TOOLTIP_MARGIN
    );

  const getTooltipStyle = (): React.CSSProperties => {
    if (!rect) return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    const pos = currentStep.position;
    const centerX = rect.left + rect.width / 2;
    if (pos === 'bottom') {
      return {
        top: rect.bottom + padding + 12,
        left: clampLeft(centerX),
        transform: 'translateX(-50%)',
      };
    }
    if (pos === 'top') {
      return {
        top: rect.top - padding - 12,
        left: clampLeft(centerX),
        transform: 'translate(-50%, -100%)',
      };
    }
    return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
  };

  // Arrow style
  const getArrowStyle = (): React.CSSProperties => {
    if (!rect) return { display: 'none' };
    const pos = currentStep.position;
    if (pos === 'bottom') {
      return {
        top: -6,
        left: '50%',
        transform: 'translateX(-50%) rotate(45deg)',
      };
    }
    if (pos === 'top') {
      return {
        bottom: -6,
        left: '50%',
        transform: 'translateX(-50%) rotate(45deg)',
      };
    }
    return { display: 'none' };
  };

  const overlay = (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999]"
          style={{ pointerEvents: 'none' }}
        >
          {/* Overlay background — gradient leaves header (top 65px) fully clear */}
          <div
            className="absolute inset-0"
            style={{
              pointerEvents: 'none',
              background: 'linear-gradient(transparent 65px, rgba(0,0,0,0.55) 65px)',
              // Cut out hole for target element
              ...(rect
                ? {
                    clipPath: `polygon(
                      0% 0%, 0% 100%, 
                      ${rect.left - padding}px 100%, 
                      ${rect.left - padding}px ${rect.top - padding}px, 
                      ${rect.right + padding}px ${rect.top - padding}px, 
                      ${rect.right + padding}px ${rect.bottom + padding}px, 
                      ${rect.left - padding}px ${rect.bottom + padding}px, 
                      ${rect.left - padding}px 100%, 
                      100% 100%, 100% 0%
                    )`,
                  }
                : {}),
            }}
          />

          {/* Highlight border */}
          {rect && (
            <div
              className="absolute border-2 border-primary rounded-lg pointer-events-none"
              style={{
                top: rect.top - padding,
                left: rect.left - padding,
                width: rect.width + padding * 2,
                height: rect.height + padding * 2,
              }}
            />
          )}

          {/* Tooltip — must re-enable pointer events so buttons work */}
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute z-[10000] w-72 bg-card border border-border rounded-xl shadow-xl p-4"
            style={{ ...getTooltipStyle(), pointerEvents: 'auto' }}
          >
            {/* Arrow */}
            <div
              className="absolute w-3 h-3 bg-card border-l border-t border-border"
              style={getArrowStyle()}
            />

            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-foreground text-sm">{currentStep.title}</h3>
              <button onClick={dismiss} className="text-muted-foreground hover:text-foreground -mt-1 -mr-1 p-1">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{currentStep.description}</p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{step + 1}/{TOUR_STEPS.length}</span>
                <button onClick={dismiss} className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2">
                  Skip tour
                </button>
              </div>
              <div className="flex gap-2">
                {step > 0 && (
                  <Button variant="ghost" size="sm" onClick={prev} className="h-7 px-2">
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Button>
                )}
                <Button size="sm" onClick={next} className="h-7 px-3 text-xs">
                  {step === TOUR_STEPS.length - 1 ? 'Done' : 'Next'}
                  {step < TOUR_STEPS.length - 1 && <ArrowRight className="h-3.5 w-3.5 ml-1" />}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(overlay, document.body);
}
