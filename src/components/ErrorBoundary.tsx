import { Component, ErrorInfo, ReactNode } from 'react';
import { ErrorFallback } from '@/components/ErrorFallback';
import { logClientError } from '@/lib/logClientError';
import { recoverStalePage } from '@/lib/recoverStalePage';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  /** Which mount site this is, for crash reporting - defaults to 'page' (the per-route usage in RouteTransition). */
  boundaryLabel?: 'page' | 'root';
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  private autoRetried = false;

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    logClientError(this.props.boundaryLabel ?? 'page', error);
    // Mixed old/new release files (seen right after a publish) surface as
    // "X is not defined" or a syntax error. Fetch fresh files once.
    const msg = error?.message ?? '';
    if (/is not defined|Unexpected token/i.test(msg) && recoverStalePage(msg)) return;
    // Most crashes are momentary (a slow load, a page switch). Quietly try
    // once more before showing the error screen.
    if (!this.autoRetried) {
      this.autoRetried = true;
      setTimeout(() => this.setState({ hasError: false, error: undefined }), 400);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.href = '/dashboard';
  };

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  public render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <ErrorFallback error={this.state.error} onRetry={this.handleRetry} onGoHome={this.handleReset} />
        )
      );
    }

    return this.props.children;
  }
}
