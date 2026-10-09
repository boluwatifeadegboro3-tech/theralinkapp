import { supabase } from '@/integrations/supabase/client';

/**
 * Fire-and-forget crash report so an uncaught error leaves a trace
 * somewhere besides a visitor's own browser console. Never throws itself -
 * a logging failure (e.g. the crash was connectivity-related in the first
 * place) must never interrupt an error boundary's own render/catch path.
 */
export function logClientError(boundary: 'route' | 'page' | 'root' | 'unhandled', error: unknown) {
  try {
    const message = error instanceof Error ? error.message : String(error ?? '');
    void supabase
      .from('client_errors' as never)
      .insert({
        boundary,
        message: message.slice(0, 2000),
        pathname: typeof window !== 'undefined' ? window.location.pathname : null,
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      } as never)
      .then(() => undefined, () => undefined);
  } catch {
    // Never let logging itself break the boundary it's logging from.
  }
}
