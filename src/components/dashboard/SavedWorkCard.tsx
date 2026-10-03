import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookmarkCheck, ChevronRight } from 'lucide-react';
import { useSavedWork } from '@/hooks/useSavedWork';
import { Button } from '@/components/ui/button';
import { DashboardCardSkeleton } from './DashboardCardSkeleton';

/** Recent saved work from the therapeutic tools — a single link into the full saved-work list. */
export function SavedWorkCard() {
  const { t } = useTranslation('dashboard');
  const { items, loading } = useSavedWork(5);
  const navigate = useNavigate();

  if (loading) return <DashboardCardSkeleton lines={1} />;
  if (items.length === 0) return null;

  return (
    <section className="rounded-xl border border-border/60 bg-card p-4 shadow-sm">
      <Button
        type="button"
        variant="ghost"
        onClick={() => navigate('/saved')}
        className="h-auto w-full justify-between gap-3 p-0 text-left hover:bg-transparent"
      >
        <span className="flex min-w-0 items-center gap-3">
          <BookmarkCheck className="h-5 w-5 shrink-0 text-primary" />
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold text-foreground">{t('savedWorkCard.title')}</span>
            <span className="block text-xs font-normal text-muted-foreground">
              {t('savedWorkCard.itemsWaiting', { count: items.length })}
            </span>
            <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
              {t('savedWorkCard.mostRecent', { label: items[0].label })}
            </span>
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </Button>
    </section>
  );
}
