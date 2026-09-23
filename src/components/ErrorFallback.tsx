import { useEffect } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

interface ErrorFallbackProps {
  error?: Error | string;
  homeHref?: string;
  homeLabel?: string;
  onRetry?: () => void;
  onGoHome: () => void;
}

/** Keeps error screens out of search results while they are on screen. */
function useNoIndex(title: string) {
  useEffect(() => {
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
  }, [title]);
}

export function ErrorFallback({ error, homeLabel, onRetry, onGoHome }: ErrorFallbackProps) {
  const { t } = useTranslation('common');
  useNoIndex(`${t('errorUi.fallback.title')} | Theralink`);
  const message = typeof error === 'string' ? error : error?.message;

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
          <Button onClick={onGoHome} className="gap-2">
            <Home className="h-4 w-4" />
            {homeLabel ?? t('errorUi.fallback.goToDashboard')}
          </Button>
        </div>
      </div>
    </div>
  );
}
