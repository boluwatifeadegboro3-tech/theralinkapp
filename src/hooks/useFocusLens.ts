import { useMemo } from 'react';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { derivedGroupsFromIds, type FocusLens } from '@/lib/focusLens';

/**
 * Thin wrapper around useFocusAreas that exposes the user's selection as a
 * reusable "lens" — flat ids, derived parent groups, custom entries, and a
 * single boolean for whether the app should adapt content.
 */
export function useFocusLens(): FocusLens & { loading: boolean } {
  const { ids, customEntries, loading } = useFocusAreas();

  const lens = useMemo<FocusLens>(() => {
    return {
      activeIds: ids,
      activeGroups: derivedGroupsFromIds(ids),
      customEntries,
      hasAny: ids.length > 0 || customEntries.length > 0,
    };
  }, [ids, customEntries]);

  return { ...lens, loading };
}
