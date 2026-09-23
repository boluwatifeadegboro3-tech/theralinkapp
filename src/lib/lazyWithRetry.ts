import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

const RETRY_DELAY_MS = 250;
// Worst case (timeout + retry-delay + timeout) must land comfortably before
// index.html's own 18s stuck-boot watchdog, so a hung chunk resolves to a
// real, actionable error screen on the first load rather than a silent
// reload-and-hang-again cycle.
const CHUNK_TIMEOUT_MS = 8000;

const wait = (delay: number) => new Promise<void>((resolve) => {
  window.setTimeout(resolve, delay);
});

// A stalled chunk request (connection hangs open with no response, rather
// than erroring) never settles the import() promise, and React Suspense has
// no built-in timeout of its own -- the whole app would sit on its loading
// fallback forever instead of ever reaching the retry/error-boundary path
// below. Racing against a timeout converts a hang into an ordinary failure.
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

/**
 * Loads route chunks defensively. A transient asset request gets one quiet
 * retry before the route boundary handles it, without reloading the document.
 */
export function lazyWithRetry<T extends ComponentType<Record<string, unknown>>>(
  importer: () => Promise<{ default: T }>,
): LazyExoticComponent<T> {
  return lazy(async () => {
    let firstError: unknown;

    try {
      const module = await withTimeout(importer(), CHUNK_TIMEOUT_MS);
      if (module?.default) return module;
      firstError = new Error('Lazy page module did not provide a default export');
    } catch (error) {
      firstError = error;
    }

    await wait(RETRY_DELAY_MS);

    try {
      const module = await withTimeout(importer(), CHUNK_TIMEOUT_MS);
      if (module?.default) return module;
      throw new Error('Lazy page module did not provide a default export');
    } catch (error) {
      console.error('Route chunk failed after a quiet retry', { firstError, error });
      throw error;
    }
  });
}
