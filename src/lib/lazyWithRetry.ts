import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

const RETRY_DELAY_MS = 250;

const wait = (delay: number) => new Promise<void>((resolve) => {
  window.setTimeout(resolve, delay);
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
      const module = await importer();
      if (module?.default) return module;
      firstError = new Error('Lazy page module did not provide a default export');
    } catch (error) {
      firstError = error;
    }

    await wait(RETRY_DELAY_MS);

    try {
      const module = await importer();
      if (module?.default) return module;
      throw new Error('Lazy page module did not provide a default export');
    } catch (error) {
      console.error('Route chunk failed after a quiet retry', { firstError, error });
      throw error;
    }
  });
}
