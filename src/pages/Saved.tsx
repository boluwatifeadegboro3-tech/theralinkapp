import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { ArrowLeft, BookmarkCheck, Check, ChevronRight, X } from 'lucide-react';
import { useSavedWork } from '@/hooks/useSavedWork';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/button';

/** Everything the user started and can come back to, deep-linked to where it lives. */
export default function Saved() {
  const { t } = useTranslation('dashboard');
  const { items, loading, markDone, remove } = useSavedWork(100);
  const navigate = useNavigate();

  usePageMeta({
    title: t('savedWorkPage.meta.title'),
    description: t('savedWorkPage.meta.description'),
  });

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-2xl mx-auto px-4 pt-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard')}
          className="mb-4 h-auto gap-1.5 px-0 text-sm text-muted-foreground hover:bg-transparent hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> {t('savedWorkPage.backToDashboard')}
        </Button>

        <h1 className="text-xl font-semibold text-foreground flex items-center gap-2 mb-1">
          <BookmarkCheck className="h-5 w-5 text-primary" />
          {t('savedWorkPage.heading')}
        </h1>
        <p className="text-sm text-muted-foreground mb-5">
          {t('savedWorkPage.subtitle')}
        </p>

        {loading && <p className="text-sm text-muted-foreground">{t('savedWorkPage.loading')}</p>}

        {!loading && items.length === 0 && (
          <div className="bg-card border border-border/50 rounded-xl p-6 text-center">
            <p className="text-sm text-muted-foreground">
              {t('savedWorkPage.emptyState')}
            </p>
          </div>
        )}

        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={`${item.kind}-${item.id}`}
              className="rounded-xl border border-border/60 bg-card p-4 shadow-sm transition-colors hover:bg-muted/30"
            >
              <Button
                variant="ghost"
                onClick={() => navigate(item.route)}
                className="h-auto w-full justify-between gap-3 p-0 text-left hover:bg-transparent"
              >
                <div className="min-w-0">
                  <p className="text-sm text-foreground truncate">{item.label}</p>
                  {item.preview && (
                    <p className="text-xs text-muted-foreground truncate">{item.preview}</p>
                  )}
                  <p className="text-[11px] text-muted-foreground/80 truncate">{item.source}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] text-muted-foreground hidden sm:inline">
                    {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Button>
              <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3">
                <span className="text-[11px] text-muted-foreground sm:hidden">
                  {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                </span>
                <div className="ml-auto flex items-center gap-1">
                  <Button variant="outline" size="sm" onClick={() => markDone(item)} className="h-8 gap-1.5 px-3 text-xs">
                    <Check className="h-3.5 w-3.5" /> {t('savedWorkPage.done')}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => remove(item)} aria-label={t('savedWorkPage.removeAriaLabel', { label: item.label })} title={t('savedWorkPage.removeTitle')} className="h-8 w-8 text-muted-foreground hover:text-destructive">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
