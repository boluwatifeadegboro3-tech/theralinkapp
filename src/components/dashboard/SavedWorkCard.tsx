import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { BookmarkCheck, Check, ChevronDown, ChevronRight, X } from 'lucide-react';
import { useSavedWork } from '@/hooks/useSavedWork';
import { Button } from '@/components/ui/button';
import { DashboardCardSkeleton } from './DashboardCardSkeleton';

const OPEN_KEY = 'theralink:saved_work_open';

/** Recent saved work from the therapeutic tools, folded away until needed. */
export function SavedWorkCard() {
  const { t } = useTranslation('dashboard');
  const { items, loading, markDone, remove } = useSavedWork(5);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { setOpen(localStorage.getItem(OPEN_KEY) === '1'); } catch { /* ignore */ }
  }, []);

  const toggle = () => {
    setOpen((prev) => {
      const next = !prev;
      try { localStorage.setItem(OPEN_KEY, next ? '1' : '0'); } catch { /* ignore */ }
      return next;
    });
  };

  if (loading) return <DashboardCardSkeleton lines={1} />;
  if (items.length === 0) return null;

  return (
    <section className="rounded-xl border border-border/60 bg-card p-4 shadow-sm">
      <Button
        type="button"
        variant="ghost"
        onClick={toggle}
        aria-expanded={open}
        className="h-auto w-full justify-between gap-3 p-0 text-left hover:bg-transparent"
      >
        <span className="flex min-w-0 items-center gap-3">
          <BookmarkCheck className="h-5 w-5 shrink-0 text-primary" />
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold text-foreground">{t('savedWorkCard.title')}</span>
            <span className="block text-xs font-normal text-muted-foreground">
              {t('savedWorkCard.itemsWaiting', { count: items.length })}
            </span>
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </Button>

      {open && (
        <div className="pt-4">
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={`${item.kind}-${item.id}`}
                className="rounded-xl border border-border/50 bg-muted/30 p-3 transition-colors hover:bg-muted/50"
              >
                <Button
                  variant="ghost"
                  onClick={() => navigate(item.route)}
                  className="h-auto w-full justify-between gap-3 p-0 text-left hover:bg-transparent"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{item.label}</p>
                    {item.preview && (
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.preview}</p>
                    )}
                    <p className="mt-1 truncate text-[11px] text-muted-foreground/80">{item.source}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                </Button>
                <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2.5">
                  <span className="text-[11px] text-muted-foreground">
                    {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="sm" onClick={() => markDone(item)} className="h-8 gap-1.5 px-3 text-xs">
                      <Check className="h-3.5 w-3.5" /> {t('savedWorkCard.done')}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => remove(item)} aria-label={t('savedWorkCard.removeAriaLabel', { label: item.label })} title={t('savedWorkCard.removeTitle')} className="h-8 w-8 text-muted-foreground hover:text-destructive">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <Button
            variant="link"
            onClick={() => navigate('/saved')}
            className="mt-2 h-auto px-0 py-1 text-xs text-primary"
          >
            {t('savedWorkCard.seeAll')}
          </Button>
        </div>
      )}
    </section>
  );
}
