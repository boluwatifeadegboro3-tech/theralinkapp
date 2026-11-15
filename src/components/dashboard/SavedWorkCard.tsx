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
      className="rounded-2xl border border-border/60 bg-card p-5 text-foreground shadow-sm"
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
      {/* Each item opens the exact piece of work, not the general list. */}
      <ul className="mt-4 space-y-1 border-t border-border/60 pt-3">
        {items.slice(0, 3).map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => navigate(item.route)}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm text-foreground hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="truncate">{item.label}</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
