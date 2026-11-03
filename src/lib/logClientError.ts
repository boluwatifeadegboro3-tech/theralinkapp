import { supabase } from '@/integrations/supabase/client';

/**
 * Fire-and-forget crash report so an uncaught error leaves a trace
 * somewhere besides a visitor's own browser console. Never throws itself -
 * a logging failure (e.g. the crash was connectivity-related in the first
 * place) must never interrupt an error boundary's own render/catch path.
 */
export function logClientError(boundary: 'route' | 'page' | 'root' | 'unhandled', error: unknown) {
  try {
    // Search-engine crawlers often fetch old cached pages whose files no
    // longer exist; those aren't real visitors, so don't report them.
    if (typeof navigator !== 'undefined' && /bot|crawler|spider|crawling/i.test(navigator.userAgent)) return;
    const message = error instanceof Error ? error.message : String(error ?? '');
    // Not real faults: a visitor closing a share sheet, or an old open tab
    // fetching files from a previous release (auto-recovered by reload).
    if (error instanceof DOMException && error.name === 'AbortError') return;
    // Slow/stalled connections timing out on a page file are network
    // conditions, not code faults; the screen offers a retry.
    if (/cancellation of share|Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Chunk load timed out/i.test(message)) return;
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
