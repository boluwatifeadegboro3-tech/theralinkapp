import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import theralinkLogo from '@/assets/theralink-logo.webp';

const CLIENT_KEY = 'theralink_tour_client_seen';
const THERAPIST_KEY = 'theralink_tour_therapist_seen';
export const TOUR_EVENT = 'theralink:start-tour';

/** Replay the walkthrough from anywhere (e.g. a Settings link). */
export function startAppTour() {
  window.dispatchEvent(new CustomEvent(TOUR_EVENT));
}

interface Step {
  title: string;
  body: string | JSX.Element;
  cta: string;
  onCta?: () => void;
  showLogo?: boolean;
  spotlight?: string; // data-tour selector
}

export function AppTour() {
  const { profile, userRole } = useAuth();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  const isTherapist = userRole === 'therapist' || userRole === 'admin';
  const storageKey = isTherapist ? THERAPIST_KEY : CLIENT_KEY;

  const steps: Step[] = useMemo(() => {

    if (isTherapist) {
      return [
        {
          showLogo: true,
          title: 'Welcome to TheraLink',
          body: 'Your clinical command center. Let\u2019s show you the five places you\u2019ll use every day.',
          cta: 'Let\u2019s go',
        },
        {
          title: 'Your dashboard',
          body: 'Every client, alert, and pending request lives on your dashboard. Start each day here.',
          cta: 'Next',
          spotlight: 'therapist-dashboard',
        },
        {
          title: 'Inviting clients',
          body: 'Send a secure invite by email. Existing users receive it in\u2011app; new users get a sign\u2011up link that auto\u2011connects them.',
          cta: 'Next',
          spotlight: 'therapist-invite',
        },
        {
          title: 'Shared reflections & sessions',
          body: 'Review what clients choose to share, run video sessions, and prepare with a hourly pre\u2011session digest.',
          cta: 'Next',
          spotlight: 'therapist-clients',
        },
        {
          title: 'Profile & settings',
          body: 'Complete your public profile so clients can discover you, and tune notifications and availability.',
          cta: 'Finish tour',
          onCta: () => navigate('/therapist?tab=profile'),
          spotlight: 'therapist-profile',
        },
      ];
    }
    return [
      {
        showLogo: true,
        title: 'Welcome to TheraLink',
        body: 'A secure mental health platform that supports your wellbeing \u2014 whether or not you\u2019re in therapy.',
        cta: 'Let\u2019s go',
      },
      {
        title: 'Start here',
        body: 'Your Home screen is where you check in, complete Today\u2019s Focus, and get personalised guidance.',
        cta: 'Next',
        spotlight: 'nav-home',
      },
      {
        title: 'Where to go depending on what you need',
        body: (
          <ul className="text-left space-y-2 text-sm text-muted-foreground">
            <li>• Need to get something off your mind? Open <strong className="text-foreground">Thera</strong>.</li>
            <li>• Want to write privately? Open <strong className="text-foreground">Reflections</strong>.</li>
            <li>• Want to see how you’re doing over time? Open <strong className="text-foreground">Progress</strong>.</li>
            <li>• Looking for professional support? Open <strong className="text-foreground">Find a therapist</strong>.</li>
            <li>• Already working with one? Connect from your <strong className="text-foreground">Connections</strong> page.</li>
          </ul>
        ),
        cta: 'Next',
      },
      {
        title: 'Your privacy',
        body: 'Everything is private by default. You decide what you share. If you connect to a therapist, only reflections you explicitly share become visible to them.',
        cta: 'Next',
      },
      {
        title: 'You\u2019re ready',
        body: 'Take a moment to check in with yourself \u2014 it takes less than a minute.',
        cta: 'Start my first check\u2011in',
        onCta: () => navigate('/check-in'),
      },
    ];
  }, [isTherapist, navigate]);

  useEffect(() => {
    if (!profile?.created_at) return;
    if (localStorage.getItem(storageKey) === '1') return;
    const ageMs = Date.now() - new Date(profile.created_at).getTime();
    if (ageMs > 24 * 60 * 60 * 1000) {
      localStorage.setItem(storageKey, '1');
      return;
    }
    const t = setTimeout(() => {
      setVisible(true);
      localStorage.setItem(storageKey, '1');
    }, 800);
    return () => clearTimeout(t);
  }, [profile?.created_at, storageKey]);

  const dismiss = () => setVisible(false);
  const current = steps[step];
  const isLast = step === steps.length - 1;

  const next = () => {
    if (isLast) {
      current.onCta?.();
      dismiss();
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-[60]"
            onClick={dismiss}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none"
            style={{
              paddingLeft: 'max(1rem, env(safe-area-inset-left))',
              paddingRight: 'max(1rem, env(safe-area-inset-right))',
              paddingTop: 'max(1rem, env(safe-area-inset-top))',
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            }}
          >
            <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-sm mx-auto pointer-events-auto overflow-hidden">
              <div className="flex items-center justify-between px-5 pt-5 pb-0">
                <div className="flex gap-1.5">
                  {steps.map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        i === step ? 'w-6 bg-primary' : i < step ? 'w-3 bg-primary/40' : 'w-3 bg-muted',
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
                    {current.showLogo ? (
                      <img
                        src={theralinkLogo}
                        alt="TheraLink"
                        width={72}
                        height={72}
                        className="w-16 h-16 object-contain mx-auto"
                      />
                    ) : (
                      <div className="w-12 h-1 rounded-full bg-primary mx-auto" />
                    )}
                    <div className="text-center space-y-2">
                      <h2 className="text-lg font-bold text-foreground leading-snug">{current.title}</h2>
                      {typeof current.body === 'string' ? (
                        <p className="text-sm text-muted-foreground leading-relaxed">{current.body}</p>
                      ) : (
                        current.body
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
                <Button className="w-full gap-2" variant={isLast ? 'hero' : 'default'} onClick={next}>
                  {current.cta}
                  {isLast ? <CheckCircle2 className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </Button>
                {!isLast && (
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
