import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LayoutDashboard, Users, Activity, ClipboardList, CheckCircle2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const TOUR_COUNT_KEY = 'therapist_tour_show_count';
const MAX_SHOWS = 3;

const STEPS = [
  {
    icon: '👋',
    title: 'Welcome to Your Command Centre',
    body: "Everything you need is organised in the sidebar. This quick tour shows you the key areas.",
    cta: "Let's go",
    bg: 'bg-primary/10',
  },
  {
    icon: <LayoutDashboard className="w-8 h-8 text-primary" />,
    title: 'Your Dashboard at a Glance',
    body: 'See active clients, who needs attention, pending reflections, and upcoming sessions — all colour-coded for urgency.',
    cta: 'Next',
    bg: 'bg-primary/10',
  },
  {
    icon: <Users className="w-8 h-8 text-blue-500" />,
    title: 'Client Workspace',
    body: 'Select any client to see their overview, session prep, notes, and between-session activity — all in one place.',
    cta: 'Next',
    bg: 'bg-blue-500/10',
  },
  {
    icon: <Activity className="w-8 h-8 text-purple-500" />,
    title: 'Between-Session Tracking',
    body: "Inside each client\u2019s workspace, the Activity tab shows check-ins, reflections, and engagement metrics at a glance.",
    cta: 'Next',
    bg: 'bg-purple-500/10',
  },
  {
    icon: <ClipboardList className="w-8 h-8 text-emerald-500" />,
    title: 'Session Prep & Notes',
    body: 'Generate AI session prep summaries and manage notes directly from the client workspace. No switching views.',
    cta: 'Next',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: <CheckCircle2 className="w-8 h-8 text-amber-500" />,
    title: "You're All Set",
    body: 'Use Tasks for follow-ups, Admin for credentials and billing, and Settings for availability. Your clients are in good hands.',
    cta: 'Start using console',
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
    const count = parseInt(localStorage.getItem(TOUR_COUNT_KEY) || '0', 10);
    if (count >= MAX_SHOWS) return;
    const timer = setTimeout(() => {
      setVisible(true);
      localStorage.setItem(TOUR_COUNT_KEY, String(count + 1));
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setVisible(false);
    onComplete?.();
  };

  const next = () => {
    if (step < STEPS.length - 1) setStep(s => s + 1);
    else dismiss();
  };

  const current = STEPS[step];

  return (
    <AnimatePresence>
      {visible && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50"
            onClick={dismiss}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-card border border-border rounded-2xl shadow-xl w-full max-w-sm pointer-events-auto">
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
                <button onClick={dismiss} className="text-muted-foreground hover:text-foreground transition-colors p-1" aria-label="Close tour">
                  <X className="w-4 h-4" />
                </button>
              </div>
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
                    <div className={cn('w-16 h-16 rounded-2xl flex items-center justify-center mx-auto', current.bg)}>
                      {typeof current.icon === 'string' ? <span className="text-3xl">{current.icon}</span> : current.icon}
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
                  <button onClick={dismiss} className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1">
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
