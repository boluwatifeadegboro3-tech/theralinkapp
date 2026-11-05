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

// Several real routes carry a bearer-strength token in the URL itself --
// /reset-password and the legacy Supabase recovery link forward
// window.location.hash (access_token, type=recovery) verbatim (see
// src/pages/Auth.tsx, src/pages/ResetPassword.tsx), and /unsubscribe,
// /email-unsubscribe and /integrations/:provider/callback carry an
// unsubscribe HMAC token, an OAuth code, or an OAuth CSRF state in the
// query string. Sentry's default integrations attach the current page URL
// (event.request.url) and navigation/click breadcrumbs (breadcrumb.data.url
// / .to / .from) to every event, query string and hash included, with no
// scrubbing unless beforeSend does it -- so a crash on any of those pages
// would otherwise ship that token to Sentry's servers. Strip the query and
// hash, keeping only origin+pathname, which is all error grouping needs.
function stripSensitiveUrlParts(url: unknown): unknown {
  if (typeof url !== 'string') return url;
  try {
    const u = new URL(url, typeof window !== 'undefined' ? window.location.origin : undefined);
    return `${u.origin}${u.pathname}`;
  } catch {
    // Not a parseable absolute/relative URL (e.g. already just a path) --
    // still cut off anything after `?` or `#` rather than send it as-is.
    return url.split(/[?#]/)[0];
  }
}

function scrubEvent<T extends { request?: { url?: string }; breadcrumbs?: Array<{ data?: Record<string, unknown> }> }>(
  event: T,
): T {
  if (event.request?.url) {
    event.request.url = stripSensitiveUrlParts(event.request.url) as string;
  }
  for (const crumb of event.breadcrumbs ?? []) {
    if (!crumb.data) continue;
    for (const key of ['url', 'to', 'from'] as const) {
      if (key in crumb.data) crumb.data[key] = stripSensitiveUrlParts(crumb.data[key]);
    }
  }
  return event;
}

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
      beforeSend(event) {
        return scrubEvent(event);
      },
      beforeBreadcrumb(breadcrumb) {
        if (breadcrumb.data) {
          for (const key of ['url', 'to', 'from'] as const) {
            if (key in breadcrumb.data) breadcrumb.data[key] = stripSensitiveUrlParts(breadcrumb.data[key]);
          }
        }
        return breadcrumb;
      },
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
