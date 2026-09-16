import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorFallbackProps {
  error?: Error | string;
  homeHref?: string;
  homeLabel?: string;
  onRefresh: () => void;
  onGoHome: () => void;
}

export function ErrorFallback({ error, homeLabel = 'Go to Dashboard', onRefresh, onGoHome }: ErrorFallbackProps) {
  const message = typeof error === 'string' ? error : error?.message;
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="h-10 w-10 text-destructive" />
        </div>
        <h1 className="text-2xl font-bold mb-2 text-foreground">Something went wrong</h1>
        <p className="text-muted-foreground mb-6">
          We're sorry, but something unexpected happened. Please try refreshing the page or go back home.
        </p>
        {process.env.NODE_ENV === 'development' && message && (
          <div className="mb-6 p-4 bg-muted rounded-lg text-left">
            <p className="text-sm font-mono text-destructive break-all">{message}</p>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={onRefresh} variant="outline" className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh Page
          </Button>
          <Button onClick={onGoHome} className="gap-2">
            <Home className="h-4 w-4" />
            {homeLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
