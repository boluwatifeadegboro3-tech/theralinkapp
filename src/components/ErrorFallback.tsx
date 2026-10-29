import { useEffect } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

interface ErrorFallbackProps {
  error?: Error | string;
  homeHref?: string;
  homeLabel?: string;
  onRetry?: () => void;
  onGoHome?: () => void;
  /**
   * 'full' (default): the whole-page crash screen. 'inline': a compact
   * banner for a boundary around one section of an otherwise-working page
   * (e.g. PageErrorBoundary) — no noindex/title hijack, no full-viewport
   * centering, and no "go to dashboard" button since the rest of the page
   * is still right there.
   */
  variant?: 'full' | 'inline';
}

/** Keeps error screens out of search results while they are on screen. */
function useNoIndex(title: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const previousTitle = document.title;
    document.title = title;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex,nofollow';
    document.head.appendChild(meta);
    return () => {
      document.title = previousTitle;
      meta.remove();
    };
  }, [title, enabled]);
}

export function ErrorFallback({ error, homeLabel, onRetry, onGoHome, variant = 'full' }: ErrorFallbackProps) {
  const { t } = useTranslation('common');
  const isInline = variant === 'inline';
  useNoIndex(`${t('errorUi.fallback.title')} | Theralink`, !isInline);
  const message = typeof error === 'string' ? error : error?.message;

  if (isInline) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-lg border border-destructive/20 bg-destructive/5 text-sm">
        <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
        <span className="text-muted-foreground">{t('errorUi.pageBoundary.body')}</span>
        {onRetry && (
          <Button variant="ghost" size="sm" onClick={onRetry} className="ml-auto gap-1.5 h-7 text-xs">
            <RotateCcw className="h-3 w-3" />
            {t('errorUi.pageBoundary.retry')}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="h-10 w-10 text-destructive" />
        </div>
        <h1 className="text-2xl font-bold mb-2 text-foreground">{t('errorUi.fallback.title')}</h1>
        <p className="text-muted-foreground mb-6">
          {t('errorUi.fallback.body')}
        </p>
        {process.env.NODE_ENV === 'development' && message && (
          <div className="mb-6 p-4 bg-muted rounded-lg text-left">
            <p className="text-sm font-mono text-destructive break-all">{message}</p>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {onRetry && (
            <Button onClick={onRetry} variant="outline" className="gap-2">
              <RotateCcw className="h-4 w-4" />
              {t('errorUi.fallback.tryAgain')}
            </Button>
          )}
          {onGoHome && (
            <Button onClick={onGoHome} className="gap-2">
              <Home className="h-4 w-4" />
              {homeLabel ?? t('errorUi.fallback.goToDashboard')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
