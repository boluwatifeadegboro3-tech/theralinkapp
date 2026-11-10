import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { getActiveActivity, clearActiveActivity, type ActiveActivity } from '@/lib/activeActivity';
import { riseIn } from '@/lib/motion';

/** One calm line offering to pick up an exercise left part-way through. */
export function ResumeActivityCard() {
  const { t } = useTranslation('dashboard');
  const reduceMotion = useReducedMotion();
  const [a, setA] = useState<ActiveActivity | null>(() => getActiveActivity());

  useEffect(() => {
    const sync = () => setA(getActiveActivity());
    window.addEventListener('theralink:activity-changed', sync);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('theralink:activity-changed', sync);
      window.removeEventListener('focus', sync);
    };
  }, []);

  if (!a) return null;

  return (
    <motion.div
      initial={reduceMotion ? false : riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
      className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground truncate">{t('launch.pickUp')}</p>
        <p className="text-xs text-muted-foreground truncate">
          {a.title} · {Math.min(a.step + 1, a.total)}/{a.total}
        </p>
      </div>
      <Link
        to={a.route}
        className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
      >
        {t('launch.resumeBtn')}
      </Link>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => clearActiveActivity()}
        className="rounded-md p-1.5 text-muted-foreground hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
