import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { getActiveActivity, clearActiveActivity, type ActiveActivity } from '@/lib/activeActivity';
import { riseIn } from '@/lib/motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

/** One calm line offering to pick up an exercise left part-way through. */
export function ResumeActivityCard() {
  const say = useSay();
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
    >
    <Card>
    <CardContent className="flex items-center gap-3 p-4">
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
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={say('Dismiss')}
        onClick={() => clearActiveActivity()}
        className="h-8 w-8 shrink-0"
      >
        <X className="h-4 w-4" />
      </Button>
    </CardContent>
    </Card>
    </motion.div>
  );
}
