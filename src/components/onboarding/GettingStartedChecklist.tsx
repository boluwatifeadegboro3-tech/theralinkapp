import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, ArrowRight, Compass } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';

const WELCOME_SHOWN_KEY = 'theralink_welcome_shown';
const WELCOME_DISMISSED_KEY = 'theralink_welcome_dismissed';
const TOUR_PENDING_KEY = 'theralink_tour_pending';

export function GettingStartedChecklist() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [showModal, setShowModal] = useState(false);
  const [showPill, setShowPill] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const isNewUser = useMemo(() => {
    if (!profile?.created_at) return false;
    const created = new Date(profile.created_at);
    const daysSince = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24);
    return daysSince < 14;
  }, [profile?.created_at]);

  useEffect(() => {
    if (localStorage.getItem(WELCOME_DISMISSED_KEY) === 'true') {
      setDismissed(true);
      return;
    }
    if (localStorage.getItem(WELCOME_SHOWN_KEY) === 'true') {
      // Already seen modal, show pill instead
      setShowPill(true);
      return;
    }
    if (!user || !isNewUser) return;
    // Don't fire on the onboarding page itself (confetti/nav timing window)
    if (pathname === '/onboarding') return;
    // Show welcome modal after 2s
    const t = setTimeout(() => {
      setShowModal(true);
      localStorage.setItem(WELCOME_SHOWN_KEY, 'true');
    }, 2000);
    return () => clearTimeout(t);
  }, [user, isNewUser, pathname]);

  const handleExplore = () => {
    setShowModal(false);
    setShowPill(false);
    localStorage.setItem(WELCOME_DISMISSED_KEY, 'true');
    // Signal AppTour to start on the next dashboard visit
    localStorage.setItem(TOUR_PENDING_KEY, 'true');
    setDismissed(true);
    navigate('/guide');
  };

  const handleDismissModal = () => {
    setShowModal(false);
    // Delay pill appearance so modal exit animation completes cleanly
    setTimeout(() => setShowPill(true), 300);
  };

  const handleDismissPill = () => {
    setShowPill(false);
    localStorage.setItem(WELCOME_DISMISSED_KEY, 'true');
    setDismissed(true);
  };

  if (!user || !isNewUser || dismissed) return null;

  return (
    <>
      {/* Welcome Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={handleDismissModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            >
              <div
                className="relative w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl p-6 pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Close button */}
                <button
                  onClick={handleDismissModal}
                  className="absolute top-3 right-3 text-muted-foreground hover:text-foreground p-1.5 rounded-lg hover:bg-muted transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>

                {/* Icon */}
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-4 mx-auto">
                  <Sparkles className="h-7 w-7 text-primary" />
                </div>

                {/* Content */}
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-foreground mb-2">
                    Welcome to Theralink 👋
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    You're all set! Theralink has everything you need to support your emotional wellbeing. Let's show you around.
                  </p>
                </div>

                {/* CTA */}
                <Button
                  onClick={handleExplore}
                  className="w-full gap-2"
                  size="lg"
                >
                  <Compass className="h-4 w-4" />
                  Explore Features
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <button
                  onClick={handleDismissModal}
                  className="w-full mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                >
                  I'll explore later
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Floating Pill */}
      <AnimatePresence>
        {showPill && !showModal && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 bg-card border border-border rounded-full shadow-lg overflow-hidden"
          >
            <button
              onClick={handleExplore}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <Compass className="h-3.5 w-3.5 text-primary" />
              Explore Theralink
            </button>
            <button
              onClick={handleDismissPill}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors border-l border-border"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
