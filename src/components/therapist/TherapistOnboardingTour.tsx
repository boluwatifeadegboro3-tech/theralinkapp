import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LayoutDashboard, Users, Activity, ClipboardList, CheckCircle2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

const TOUR_COUNT_KEY_PREFIX = 'therapist_tour_show_count:';
const MAX_SHOWS = 2;

const STEP_KEYS = [
  { icon: '👋', titleKey: 'therapistTour.welcomeTitle', bodyKey: 'therapistTour.welcomeBody', ctaKey: 'therapistTour.letsGo', bg: 'bg-primary/10', isLast: false },
  { icon: <LayoutDashboard className="w-8 h-8 text-primary" />, titleKey: 'therapistTour.dashboardTitle', bodyKey: 'therapistTour.dashboardBody', ctaKey: 'therapistTour.next', bg: 'bg-primary/10', isLast: false },
  { icon: <Users className="w-8 h-8 text-blue-500" />, titleKey: 'therapistTour.clientTitle', bodyKey: 'therapistTour.clientBody', ctaKey: 'therapistTour.next', bg: 'bg-blue-500/10', isLast: false },
  { icon: <Activity className="w-8 h-8 text-purple-500" />, titleKey: 'therapistTour.activityTitle', bodyKey: 'therapistTour.activityBody', ctaKey: 'therapistTour.next', bg: 'bg-purple-500/10', isLast: false },
  { icon: <ClipboardList className="w-8 h-8 text-emerald-500" />, titleKey: 'therapistTour.prepTitle', bodyKey: 'therapistTour.prepBody', ctaKey: 'therapistTour.next', bg: 'bg-emerald-500/10', isLast: false },
  { icon: <CheckCircle2 className="w-8 h-8 text-amber-500" />, titleKey: 'therapistTour.allSetTitle', bodyKey: 'therapistTour.allSetBody', ctaKey: 'therapistTour.startConsole', bg: 'bg-amber-500/10', isLast: true },
];

interface TherapistOnboardingTourProps {
  onComplete?: () => void;
}

export function TherapistOnboardingTour({ onComplete }: TherapistOnboardingTourProps) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    const key = `${TOUR_COUNT_KEY_PREFIX}${user.id}`;

    (async () => {
      // Server-side: if already completed, never show again.
      const { data } = await supabase
        .from('profiles')
        .select('therapist_tour_completed')
        .eq('id', user.id)
        .maybeSingle();
      if (cancelled) return;
      if ((data as any)?.therapist_tour_completed) return;

      const count = parseInt(localStorage.getItem(key) || '0', 10);
      if (count >= MAX_SHOWS) return;

      const timer = setTimeout(() => {
        if (cancelled) return;
        setVisible(true);
        localStorage.setItem(key, String(count + 1));
      }, 800);
      return () => clearTimeout(timer);
    })();

    return () => { cancelled = true; };
  }, [user?.id]);

  const markCompleted = async () => {
    if (!user?.id) return;
    try {
      await supabase
        .from('profiles')
        .update({ therapist_tour_completed: true } as any)
        .eq('id', user.id);
    } catch {
      // non-blocking
    }
  };

  const dismiss = (opts: { completed?: boolean } = {}) => {
    setVisible(false);
    if (opts.completed) void markCompleted();
    onComplete?.();
  };
  const next = () => {
    if (step < STEP_KEYS.length - 1) {
      setStep(s => s + 1);
    } else {
      dismiss({ completed: true });
    }
  };

  const current = STEP_KEYS[step];

  return (
    <AnimatePresence>
      {visible && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 z-50" onClick={() => dismiss()} />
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
                  {STEP_KEYS.map((_, i) => (
                    <div key={i} className={cn('h-1.5 rounded-full transition-all duration-300', i === step ? 'w-6 bg-primary' : i < step ? 'w-3 bg-primary/40' : 'w-3 bg-muted')} />
                  ))}
                </div>
                <button onClick={() => dismiss()} className="text-muted-foreground hover:text-foreground transition-colors p-1" aria-label={t('therapistTour.closeTour')}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <AnimatePresence mode="wait">
                  <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-4">
                    <div className={cn('w-16 h-16 rounded-2xl flex items-center justify-center mx-auto', current.bg)}>
                      {typeof current.icon === 'string' ? <span className="text-3xl">{current.icon}</span> : current.icon}
                    </div>
                    <div className="text-center space-y-2">
                      <h2 className="text-lg font-bold text-foreground">{t(current.titleKey)}</h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">{t(current.bodyKey)}</p>
                    </div>
                  </motion.div>
                </AnimatePresence>
                <Button className="w-full gap-2" onClick={next} variant={current.isLast ? 'hero' : 'default'}>
                  {t(current.ctaKey)}
                  {!current.isLast && <ChevronRight className="w-4 h-4" />}
                </Button>
                {step < STEP_KEYS.length - 1 && (
                  <button onClick={() => dismiss({ completed: true })} className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1">
                    {t('therapistTour.skipTour')}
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
