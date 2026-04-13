import { useEffect, useState, createContext, useContext, useCallback, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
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

// ─── Messages ─────────────────────────────────────────────────────────────────

const MESSAGES: Record<TheraMomentTrigger, string[]> = {
  low_mood_checkin: [
    "That took courage to log. Be gentle with yourself today.",
    "Naming how you feel is the first step. I'm here.",
    "Hard days are part of the journey. You showed up — that matters.",
  ],
  high_stress_checkin: [
    "You're carrying a lot right now. Try the breathing reset — it helps.",
    "Stress noted. Even one slow breath can shift things. You've got this.",
    "Thank you for checking in honestly. Rest when you can.",
  ],
  good_checkin: [
    "Love to see it. Moments like this are worth savouring.",
    "You're doing the work — and it shows.",
    "A good day logged. Keep building on it.",
  ],
  module_completed: [
    "You keep showing up. That matters more than you know.",
    "One more module down. The progress is real, even when it's subtle.",
    "Nice work today. Learning this stuff is genuinely hard — well done.",
  ],
  streak_3: [
    "3 days in a row. That's a pattern forming.",
    "Consistency is the quietest superpower.",
  ],
  streak_7: [
    "A full week. Not because you had to — because you chose to.",
    "Seven days. That's real commitment. Be proud of that.",
  ],
  streak_14: [
    "Two weeks of showing up for yourself. That's something.",
    "14 days. The habit is yours now.",
  ],
  streak_30: [
    "30 days. Whatever brought you here — you stayed. That's everything.",
    "A month of choosing yourself. That's not a streak, that's a life change.",
  ],
  challenge_completed: [
    "Challenge complete. Small wins add up to big shifts.",
    "Done. You showed up every step of the way.",
  ],
  first_checkin: [
    "Your first check-in. Welcome — I'm glad you're here.",
    "That first step is often the hardest. You did it.",
  ],
  trauma_checkin: [
    "You're safe right now. One breath at a time.",
    "That was brave to name. You don't have to carry it all today.",
    "Naming hard things takes real courage. I'm here with you.",
    "You showed up even with this weight on you. That matters.",
  ],
};

function getMessage(trigger: TheraMomentTrigger): string {
  const options = MESSAGES[trigger];
  return options[Math.floor(Math.random() * options.length)];
}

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
  const { t } = useTranslation('dashboard');
  const [moments, setMoments] = useState<ActiveMoment[]>([]);
  const [counter, setCounter] = useState(0);

  const trigger = useCallback((event: TheraMomentTrigger) => {
    const message = getMessage(event);
    const id = Date.now() + counter;
    setCounter(c => c + 1);
    setMoments(prev => [...prev, { id, message }]);

    // Auto-dismiss after 5.5s
    setTimeout(() => {
      setMoments(prev => prev.filter(m => m.id !== id));
    }, 5500);
  }, [counter]);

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
        <AnimatePresence mode="sync">
          {moments.map(moment => (
            <motion.div
              key={moment.id}
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="pointer-events-auto w-full max-w-sm"
            >
              <div className="relative rounded-2xl bg-card border border-border shadow-lg px-5 py-4 flex items-start gap-3">
                {/* Thera avatar dot */}
                <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-base leading-none">🌿</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-primary mb-0.5">Thera</p>
                  <p className="text-sm text-foreground leading-relaxed">{moment.message}</p>
                </div>
                <button
                  onClick={() => dismiss(moment.id)}
                  className="shrink-0 text-muted-foreground hover:text-foreground transition-colors mt-0.5"
                  aria-label="Dismiss"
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
        </AnimatePresence>
      </div>
    </TheraMomentContext.Provider>
  );
}
