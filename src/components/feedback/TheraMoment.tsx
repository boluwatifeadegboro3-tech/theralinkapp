import { useEffect, useState, createContext, useContext, useCallback, useMemo, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Leaf, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

// ─── Types ────────────────────────────────────────────────────────────────────

export type TheraMomentTrigger =
  | 'low_mood_checkin'
  | 'high_stress_checkin'
  | 'good_checkin'
  | 'module_completed'
  | 'streak_3'
  | 'streak_7'
  | 'streak_14'
  | 'streak_30'
  | 'challenge_completed'
  | 'first_checkin'
  | 'trauma_checkin';

const TRIGGERS: TheraMomentTrigger[] = [
  'low_mood_checkin',
  'high_stress_checkin',
  'good_checkin',
  'module_completed',
  'streak_3',
  'streak_7',
  'streak_14',
  'streak_30',
  'challenge_completed',
  'first_checkin',
  'trauma_checkin',
];

// ─── Context ──────────────────────────────────────────────────────────────────

interface TheraMomentContextType {
  trigger: (event: TheraMomentTrigger) => void;
}

const TheraMomentContext = createContext<TheraMomentContextType>({ trigger: () => {} });

export function useTheraMoment() {
  return useContext(TheraMomentContext);
}

// ─── Provider ─────────────────────────────────────────────────────────────────

interface ActiveMoment {
  id: number;
  message: string;
}

export function TheraMomentProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation(['dashboard', 'common']);
  const [moments, setMoments] = useState<ActiveMoment[]>([]);
  const [counter, setCounter] = useState(0);

  const messagesByTrigger = useMemo(() => {
    const record = {} as Record<TheraMomentTrigger, string[]>;
    for (const trigger of TRIGGERS) {
      record[trigger] = t(`theraMoment.messages.${trigger}`, { returnObjects: true }) as string[];
    }
    return record;
  }, [t]);

  const getMessage = useCallback((event: TheraMomentTrigger) => {
    const options = messagesByTrigger[event];
    return options[Math.floor(Math.random() * options.length)];
  }, [messagesByTrigger]);

  const trigger = useCallback((event: TheraMomentTrigger) => {
    const message = getMessage(event);
    const id = Date.now() + counter;
    setCounter(c => c + 1);
    setMoments(prev => [...prev, { id, message }]);

    // Auto-dismiss after 5.5s
    setTimeout(() => {
      setMoments(prev => prev.filter(m => m.id !== id));
    }, 5500);
  }, [counter, getMessage]);

  const dismiss = useCallback((id: number) => {
    setMoments(prev => prev.filter(m => m.id !== id));
  }, []);

  return (
    <TheraMomentContext.Provider value={{ trigger }}>
      {children}
      {/* Overlay stack */}
      <div
        aria-live="polite"
        className="fixed bottom-24 left-0 right-0 flex flex-col items-center gap-3 z-50 pointer-events-none px-4 md:bottom-8"
      >
        {moments.map(moment => (
          <motion.div
            key={moment.id}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="pointer-events-auto w-full max-w-sm"
          >
            <div className="relative rounded-2xl bg-card border border-border shadow-lg px-5 py-4 flex items-start gap-3">
              {/* Thera avatar dot */}
              <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
                <Leaf className="h-4 w-4 text-primary" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-primary mb-0.5">Thera</p>
                <p className="text-sm text-foreground leading-relaxed">{moment.message}</p>
              </div>
              <button
                onClick={() => dismiss(moment.id)}
                className="shrink-0 text-muted-foreground hover:text-foreground transition-colors mt-0.5"
                aria-label={t('common:aria.dismiss')}
              >
                <X className="h-4 w-4" />
              </button>
              {/* Progress bar */}
              <motion.div
                className="absolute bottom-0 left-0 h-0.5 rounded-b-2xl bg-primary/30"
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 5.5, ease: 'linear' }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </TheraMomentContext.Provider>
  );
}
