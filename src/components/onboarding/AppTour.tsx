import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import theralinkLogo from '@/assets/theralink-logo.webp';

const TOUR_COUNT_KEY = 'theralink_tour_show_count';
const MAX_SHOWS = 1;

const STEP_KEYS = [
  { emoji: null, useLogo: true, titleKey: 'tour.welcome', bodyKey: 'tour.welcomeBody', ctaKey: 'tour.letsGo', isLast: false },
  { emoji: '🏠', useLogo: false, titleKey: 'tour.dashboard', bodyKey: 'tour.dashboardBody', ctaKey: 'tour.next', isLast: false },
  { emoji: '✅', useLogo: false, titleKey: 'tour.checkIn', bodyKey: 'tour.checkInBody', ctaKey: 'tour.next', isLast: false },
  { emoji: '🧰', useLogo: false, titleKey: 'tour.support', bodyKey: 'tour.supportBody', ctaKey: 'tour.next', isLast: false },
  { emoji: '📊', useLogo: false, titleKey: 'tour.insights', bodyKey: 'tour.insightsBody', ctaKey: 'tour.next', isLast: false },
  { emoji: '💬', useLogo: false, titleKey: 'tour.thera', bodyKey: 'tour.theraBody', ctaKey: 'tour.next', isLast: false },
  { emoji: '🎉', useLogo: false, titleKey: 'tour.allSet', bodyKey: 'tour.allSetBody', ctaKey: 'tour.startExploring', isLast: true },
];

export function AppTour() {
  const { t } = useTranslation('dashboard');
  const { profile } = useAuth();
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const count = parseInt(localStorage.getItem(TOUR_COUNT_KEY) || '0', 10);
    if (count >= MAX_SHOWS) return;
    if (!profile?.created_at) return;
    // New users only: account created within the last 24 hours
    const ageMs = Date.now() - new Date(profile.created_at).getTime();
    if (ageMs > 24 * 60 * 60 * 1000) {
      localStorage.setItem(TOUR_COUNT_KEY, String(MAX_SHOWS));
      return;
    }
    const timer = setTimeout(() => {
      setVisible(true);
      localStorage.setItem(TOUR_COUNT_KEY, String(MAX_SHOWS));
    }, 800);
    return () => clearTimeout(timer);
  }, [profile?.created_at]);

  const dismiss = () => setVisible(false);
  const next = () => {
    if (step < STEP_KEYS.length - 1) setStep((s) => s + 1);
    else dismiss();
  };

  const current = STEP_KEYS[step];

  return (
    <AnimatePresence>
      {visible && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-[60]" onClick={dismiss} />
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 24 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-sm pointer-events-auto overflow-hidden">
              <div className="flex items-center justify-between px-5 pt-5 pb-0">
                <div className="flex gap-1.5">
                  {STEP_KEYS.map((_, i) => (
                    <div key={i} className={cn('h-1.5 rounded-full transition-all duration-300', i === step ? 'w-6 bg-primary' : i < step ? 'w-3 bg-primary/40' : 'w-3 bg-muted')} />
                  ))}
                </div>
                <button onClick={dismiss} className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md" aria-label={t('tour.closeTour')}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-5">
                <AnimatePresence mode="wait">
                  <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.18 }} className="space-y-4">
                    {current.useLogo ? (
                      <img src={theralinkLogo} alt="Theralink" width={80} height={80} decoding="async" loading="lazy" className="w-20 h-20 object-contain mx-auto" />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                        <span className="text-3xl leading-none">{current.emoji}</span>
                      </div>
                    )}
                    <div className="text-center space-y-2">
                      <h2 className="text-lg font-bold text-foreground leading-snug">{t(current.titleKey)}</h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">{t(current.bodyKey)}</p>
                    </div>
                  </motion.div>
                </AnimatePresence>
                <Button className="w-full gap-2" variant={current.isLast ? 'hero' : 'default'} onClick={next}>
                  {t(current.ctaKey)}
                  {current.isLast ? <CheckCircle2 className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </Button>
                {step < STEP_KEYS.length - 1 && (
                  <button onClick={dismiss} className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1">
                    {t('tour.skipTour')}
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
