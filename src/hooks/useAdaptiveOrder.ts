import { useCallback, useEffect, useState } from 'react';

/**
 * Adaptive ordering for dashboard shortcuts.
 *
 * Counts how often each shortcut is actually used and surfaces the most-used
 * ones first, so the dashboard slowly reshapes itself around what a person
 * really reaches for. Untouched items keep their original relative order, so
 * nothing ever disappears — it just moves down.
 */
const STORAGE_PREFIX = 'theralink_usage_';

type Counts = Record<string, number>;

function readCounts(scope: string): Counts {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + scope);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object' ? (parsed as Counts) : {};
  } catch {
    return {};
  }
}

export function useAdaptiveOrder(scope: string) {
  const [counts, setCounts] = useState<Counts>(() => readCounts(scope));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-syncs counts when `scope` changes after mount (the hook can be reused with a different scope); the initial value is already a lazy useState initializer above
    setCounts(readCounts(scope));
  }, [scope]);

  const recordUse = useCallback(
    (id: string) => {
      setCounts((prev) => {
        const next = { ...prev, [id]: (prev[id] ?? 0) + 1 };
        try {
          localStorage.setItem(STORAGE_PREFIX + scope, JSON.stringify(next));
        } catch {
          /* storage unavailable — ordering simply stays as-is */
        }
        return next;
      });
    },
    [scope],
  );

  /** Stable sort: most-used first, original order preserved for ties. */
  const sortByUse = useCallback(
    <T,>(items: T[], getId: (item: T) => string): T[] =>
      items
        .map((item, index) => ({ item, index, uses: counts[getId(item)] ?? 0 }))
        .sort((a, b) => (b.uses - a.uses) || (a.index - b.index))
        .map((e) => e.item),
    [counts],
  );

  return { counts, recordUse, sortByUse };
}
