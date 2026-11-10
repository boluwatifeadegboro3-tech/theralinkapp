import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { BookmarkCheck, ChevronRight } from 'lucide-react';
import { useSavedWork } from '@/hooks/useSavedWork';
import { Button } from '@/components/ui/button';
import { DashboardCardSkeleton } from './DashboardCardSkeleton';
import { riseIn } from '@/lib/motion';

const SAGE = 'hsl(var(--sage))';

/** Recent saved work from the therapeutic tools — a single link into the full saved-work list. */
export function SavedWorkCard() {
  const { t } = useTranslation('dashboard');
  const { items, loading } = useSavedWork(5);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  if (loading) return <DashboardCardSkeleton lines={1} />;
  if (items.length === 0) return null;

  return (
    <motion.section
      initial={reduceMotion ? false : riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
      className="rounded-2xl p-5 text-foreground"
      style={{
        borderLeft: `3px solid ${SAGE}`,
        border: '1px solid hsl(var(--sage) / 0.14)',
        borderLeftColor: SAGE,
        boxShadow: '0 1px 2px rgba(26,23,20,0.03), 0 6px 20px -12px hsl(var(--sage) / 0.20)',
      }}
    >
      <Button
        type="button"
        variant="ghost"
        onClick={() => navigate('/saved')}
        className="h-auto w-full justify-between gap-3 p-0 text-left hover:bg-transparent"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <BookmarkCheck className="h-5 w-5 text-primary" />
          </span>
          <span className="min-w-0">
            <span className="font-display block text-lg font-light leading-tight text-foreground">{t('savedWorkCard.title')}</span>
            <span className="mt-1 block text-xs font-medium" style={{ color: SAGE }}>
              {t('savedWorkCard.itemsWaiting', { count: items.length })}
            </span>
            <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
              {t('savedWorkCard.mostRecent', { label: items[0].label })}
            </span>
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </Button>
    </motion.section>
  );
}
