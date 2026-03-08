import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users, Calendar, BarChart3, FileText, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'therapist_tour_seen';

const STEPS = [
  {
    icon: '👋',
    title: 'Welcome to Your Therapist Console',
    body: "You're approved and ready to go. This quick tour covers the key things you can do here.",
    cta: "Let's go",
    color: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    icon: <Users className="w-8 h-8 text-blue-500" />,
    title: 'Invite Your First Client',
    body: 'Go to the Clients tab and use "Invite Client" to send a connection request by email. Clients confirm from their side.',
    cta: 'Got it',
    color: 'text-blue-600',
    bg: 'bg-blue-500/10',
  },
  {
    icon: <FileText className="w-8 h-8 text-purple-500" />,
    title: 'Prepare for Sessions',
    body: 'Use Session Prep to generate AI-powered summaries of your client\'s recent emotional data before each session.',
    cta: 'Next',
    color: 'text-purple-600',
    bg: 'bg-purple-500/10',
  },
  {
    icon: <BarChart3 className="w-8 h-8 text-emerald-500" />,
    title: 'Track Client Progress',
    body: 'The Insights tab shows mood trends, emotional patterns, and regulation usage across all your clients.',
    cta: 'Next',
    color: 'text-emerald-600',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: <CheckCircle2 className="w-8 h-8 text-amber-500" />,
    title: "You're All Set",
    body: 'Assign exercises, write session notes in Workspace, and monitor wellness from one place. Your clients are in good hands.',
    cta: 'Start using console',
    color: 'text-amber-600',
    bg: 'bg-amber-500/10',
    isLast: true,
  },
];

interface TherapistOnboardingTourProps {
  onComplete?: () => void;
}

export function TherapistOnboardingTour({ onComplete }: TherapistOnboardingTourProps) {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY);
    if (!seen) {
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, '1');
    setVisible(false);
    onComplete?.();
  };

  const next = () => {
    if (step < STEPS.length - 1) {
      setStep(s => s + 1);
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
            className="fixed inset-0 bg-black/40 z-50"
            onClick={dismiss}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-card border border-border rounded-2xl shadow-xl w-full max-w-sm pointer-events-auto">
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-5 pb-0">
                <div className="flex gap-1.5">
                  {STEPS.map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        i === step ? 'w-6 bg-primary' : i < step ? 'w-3 bg-primary/40' : 'w-3 bg-muted'
                      )}
                    />
                  ))}
                </div>
                <button
                  onClick={dismiss}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1"
                  aria-label="Close tour"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div className={cn(
                      'w-16 h-16 rounded-2xl flex items-center justify-center mx-auto',
                      current.bg
                    )}>
                      {typeof current.icon === 'string' ? (
                        <span className="text-3xl">{current.icon}</span>
                      ) : current.icon}
                    </div>

                    <div className="text-center space-y-2">
                      <h2 className="text-lg font-bold text-foreground">{current.title}</h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">{current.body}</p>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <Button
                  className="w-full gap-2"
                  onClick={next}
                  variant={(current as { isLast?: boolean }).isLast ? 'hero' : 'default'}
                >
                  {current.cta}
                  {!(current as { isLast?: boolean }).isLast && <ChevronRight className="w-4 h-4" />}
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
