import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import theralinkLogo from '@/assets/theralink-logo.webp';

const TOUR_KEY = 'theralink_tour_completed_at';
const TOUR_PENDING_KEY = 'theralink_tour_pending';

const STEPS = [
  {
    emoji: null,
    useLogo: true,
    title: 'Welcome to Theralink 👋',
    body: "Your personal mental wellness companion. Let's take a quick tour so you know your way around.",
    cta: "Let's go",
    isLast: false,
  },
  {
    emoji: '🏠',
    useLogo: false,
    title: 'Your Dashboard',
    body: "Your home base. See your daily focus prompt, streak, and quick access to everything you need — all in one place.",
    cta: 'Next',
    isLast: false,
  },
  {
    emoji: '✅',
    useLogo: false,
    title: 'Daily Check-in',
    body: "Rate your mood and stress each day. Just a few taps. Over time, this builds patterns your therapist can see too.",
    cta: 'Next',
    isLast: false,
  },
  {
    emoji: '🧰',
    useLogo: false,
    title: 'Between-session Support',
    body: 'Journal, chat with Thera, run clinical assessments, and use evidence-based therapeutic tools — all between your therapy sessions.',
    cta: 'Next',
    isLast: false,
  },
  {
    emoji: '📊',
    useLogo: false,
    title: 'Progress Insights',
    body: 'Track your mood trends, emotional patterns, and consistency over time. A great thing to bring up in your next session.',
    cta: 'Next',
    isLast: false,
  },
  {
    emoji: '💬',
    useLogo: false,
    title: 'Chat with Thera',
    body: 'Your AI companion, available 24/7. Ask anything, explore your feelings, vent freely — Thera is here whenever you need it.',
    cta: 'Next',
    isLast: false,
  },
  {
    emoji: '🎉',
    useLogo: false,
    title: "You're all set!",
    body: "Explore at your own pace. We're here whenever you need us. Your therapist can also assign you exercises directly through the app.",
    cta: 'Start exploring',
    isLast: true,
  },
];

export function AppTour() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const completedAt = localStorage.getItem(TOUR_KEY);
    if (completedAt) {
      const daysSince = (Date.now() - Number(completedAt)) / (1000 * 60 * 60 * 24);
      if (daysSince < 30) return;
    }

    const timer = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    localStorage.setItem(TOUR_KEY, String(Date.now()));
    localStorage.removeItem(TOUR_PENDING_KEY);
    setVisible(false);
  };

  const next = () => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      dismiss();
    }
  };

  const current = STEPS[step];

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[60]"
            onClick={dismiss}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 24 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-sm pointer-events-auto overflow-hidden">
              {/* Progress dots + close */}
              <div className="flex items-center justify-between px-5 pt-5 pb-0">
                <div className="flex gap-1.5">
                  {STEPS.map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        i === step
                          ? 'w-6 bg-primary'
                          : i < step
                          ? 'w-3 bg-primary/40'
                          : 'w-3 bg-muted'
                      )}
                    />
                  ))}
                </div>
                <button
                  onClick={dismiss}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md"
                  aria-label="Close tour"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    {/* Icon / logo */}
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                      {current.useLogo ? (
                        <img
                          src={theralinkLogo}
                          alt="Theralink"
                          className="w-10 h-10 object-contain"
                        />
                      ) : (
                        <span className="text-3xl leading-none">{current.emoji}</span>
                      )}
                    </div>

                    {/* Text */}
                    <div className="text-center space-y-2">
                      <h2 className="text-lg font-bold text-foreground leading-snug">
                        {current.title}
                      </h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {current.body}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* CTA */}
                <Button
                  className="w-full gap-2"
                  variant={current.isLast ? 'hero' : 'default'}
                  onClick={next}
                >
                  {current.cta}
                  {current.isLast ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </Button>

                {step < STEPS.length - 1 && (
                  <button
                    onClick={dismiss}
                    className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                  >
                    Skip tour
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
