/**
 * Optional APM/error-monitoring sink (Phase 8, priority 17 -- "no external
 * APM service" was a real gap: errors only ever reached client_errors in
 * Supabase, with no alerting layer on top). Dormant until VITE_SENTRY_DSN
 * is set: no network request, and the @sentry/react chunk is only ever
 * fetched here, dynamically, inside the same idle-deferred init path
 * main.tsx already uses for i18n and the service worker. client_errors
 * (logClientError.ts) stays the primary, always-on error sink either way --
 * this is a secondary forward, not a replacement.
 */
let sentryModule: typeof import('@sentry/react') | null = null;

export async function initSentry(): Promise<void> {
  const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
  if (!dsn) return;
  try {
    const Sentry = await import('@sentry/react');
    Sentry.init({
      dsn,
      environment: import.meta.env.MODE,
      // Error reporting only -- no performance/session tracing, so this
      // stays a monitoring sink rather than another source of user data
      // leaving the app.
      tracesSampleRate: 0,
    });
    sentryModule = Sentry;
  } catch {
    // Sentry unreachable (ad blocker, network issue, bad DSN) -- never
    // block anything on this; client_errors already has the error.
  }
}

export function reportToSentry(error: unknown, context?: Record<string, unknown>): void {
  if (!sentryModule) return;
  try {
    sentryModule.captureException(error, context ? { extra: context } : undefined);
  } catch {
    // Secondary sink -- a failure here must never surface to the caller.
  }
}
