import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { isAllEnglishLoaded, loadAllEnglish, loadAllOfLanguage } from '@/i18n';
import { recoverStalePage } from './recoverStalePage';

// Slow mobile connections can take well over 8s to fetch and parse a page
// file. Each attempt gets a generous window, and a stalled attempt is retried
// quietly (a fresh request often succeeds where a hung one never settles).
const ATTEMPT_TIMEOUTS_MS = [15000, 20000, 30000];
const LANGUAGE_WAIT_MS = 5000;
const RETRY_DELAYS_MS = [400, 1200];

const wait = (delay: number) => new Promise<void>((resolve) => {
  window.setTimeout(resolve, delay);
});

const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
  new Promise((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new Error(`Chunk load timed out after ${ms}ms`)),
      ms
    );
    promise.then(
      (value) => { window.clearTimeout(timer); resolve(value); },
      (error) => { window.clearTimeout(timer); reject(error); }
    );
  });

const waitForOnline = () =>
  typeof navigator !== 'undefined' && navigator.onLine === false
    ? new Promise<void>((resolve) => {
        const done = () => { window.clearTimeout(timer); window.removeEventListener('online', done); resolve(); };
        window.addEventListener('online', done);
        const timer = window.setTimeout(done, 15000);
      })
    : Promise.resolve();

/**
 * Loads page files defensively: up to three quiet attempts with growing
 * time windows, waiting for connectivity if offline. One guarded reload may
 * recover a stale release; if it cannot navigate, the error boundary takes over.
 *
 * The page's English is fetched alongside it, so no screen shows before its
 * words. Pass `firstScreenTextOnly` only for a page whose text is all in
 * src/i18n/english/firstScreens.ts or imported by the page itself.
 */
export function lazyWithRetry<T extends ComponentType<Record<string, unknown>>>(
  importer: () => Promise<{ default: T }>,
  { firstScreenTextOnly = false }: { firstScreenTextOnly?: boolean } = {},
): LazyExoticComponent<T> {
  const load = async () => {
    if (firstScreenTextOnly) return importer();
    // Other languages are waited for only briefly: English is always there to show.
    const language = Promise.race([loadAllOfLanguage(), wait(LANGUAGE_WAIT_MS)]);
    const [module] = await Promise.all([importer(), isAllEnglishLoaded() ? undefined : loadAllEnglish(), language]);
    return module;
  };
  return lazy(async () => {
    let lastError: unknown;
    for (let i = 0; i < ATTEMPT_TIMEOUTS_MS.length; i++) {
      if (i > 0) {
        await wait(RETRY_DELAYS_MS[i - 1] ?? 1200);
        await waitForOnline();
      }
      try {
        const module = await withTimeout(load(), ATTEMPT_TIMEOUTS_MS[i]);
        if (module?.default) return module;
        lastError = new Error('Lazy page module did not provide a default export');
      } catch (error) {
        lastError = error;
      }
    }
    const message = lastError instanceof Error ? lastError.message : String(lastError);
    // A parser rejection from the importer is a failed page-file load, not
    // an arbitrary render error. Stale/malformed cached scripts may surface
    // as the reported "Unexpected token '{'" instead of a fetch failure.
    const isPageParseFailure = lastError instanceof SyntaxError && /unexpected token|unexpected end of (?:input|script)/i.test(message);
    const isPageFetchFailure = isPageParseFailure || /dynamically imported module|loading chunk|chunk load timed out|module script|importing a module script/i.test(message);
    if (isPageFetchFailure && recoverStalePage(message)) {
      // Keep the loading UI during navigation instead of flashing a crash.
      return new Promise<{ default: T }>(() => {});
    }
    console.error('Page file failed after quiet retries', lastError);
    throw lastError;
  });
}
