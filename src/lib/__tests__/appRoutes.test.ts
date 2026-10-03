import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import { isValidAppRoute } from '@/lib/appRoutes';

/**
 * ROUTE_PATTERNS in appRoutes.ts is hand-maintained and must stay in sync
 * with App.tsx's real route table — a route missing here gets silently
 * dropped from any AI suggestion or focus-plan action that points at it.
 * This reads App.tsx directly so the list can't drift again without a
 * failing test.
 */
function registeredAppPaths(): string[] {
  const source = readFileSync(join(__dirname, '../../App.tsx'), 'utf-8');
  const matches = source.matchAll(/path:\s*["']([^"']+)["']/g);
  return [...matches].map((m) => m[1]).filter((p) => p !== '*');
}

describe('appRoutes ROUTE_PATTERNS stays in sync with App.tsx', () => {
  const paths = registeredAppPaths();

  it('found a non-trivial number of registered routes to check', () => {
    expect(paths.length).toBeGreaterThan(50);
  });

  it.each(paths)('registers %s', (path) => {
    expect(isValidAppRoute(path)).toBe(true);
  });
});
