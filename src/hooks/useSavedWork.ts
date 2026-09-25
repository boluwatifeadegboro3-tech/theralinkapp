import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toolEntryPreview, toolRouteInfo } from '@/lib/toolRoutes';
import { loadDismissedKeys, recordDismissal } from '@/lib/dismissals';

export interface SavedWorkItem {
  id: string;
  kind: 'tool' | 'track' | 'journal';
  label: string;
  preview: string;
  source: string;
  createdAt: string;
  route: string;
}

/**
 * Stable identity for an item, independent of the underlying row id *and* of
 * any progress-dependent part of the route (e.g. the next module of a track).
 * Once retired, an item must never come back because its deep link moved on.
 */
export const savedWorkSignature = (item: Pick<SavedWorkItem, 'kind' | 'route' | 'label'>) => {
  const [path, query = ''] = item.route.split('?');
  if (item.kind === 'track') {
    const trackId = new URLSearchParams(query).get('trackId') ?? '';
    return `track|${trackId || item.label.toLowerCase()}`;
  }
  return `${item.kind}|${path}|${item.label.toLowerCase()}`;
};


const journalDraftKeys = (userId: string) => ({
  body: `theralink_draft_journal_plain_${userId}`,
  title: `theralink_draft_journal_title_${userId}`,
});

/** Everything the user started but hasn't finished, deep-linked back to where it can be resumed. */
export function useSavedWork(limit = 50) {
  const { user } = useAuth();
  const { t } = useTranslation('dashboard');
  const [items, setItems] = useState<SavedWorkItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);

    const merged: SavedWorkItem[] = [];

    // 1. Unfinished therapeutic tool entries (covers habit tracker, worry tree, etc).
    const { data: toolRows } = await (supabase as any)
      .from('user_tool_entries')
      .select('id, tool_type, entry_data, created_at')
      .eq('user_id', user.id)
      .is('completed_at', null)
      .is('dismissed_at', null)
      .order('created_at', { ascending: false })
      .limit(limit * 4);

    for (const row of (toolRows ?? []) as any[]) {
      const info = toolRouteInfo(t, row.tool_type);
      if (!info.isTool || !row.created_at) continue;
      const preview = toolEntryPreview(t, row.tool_type, row.entry_data).slice(0, 90);
      // Only list work the user actually put something into — opening a tool
      // without writing anything should not create a saved-work entry.
      if (!preview.trim()) continue;
      merged.push({
        id: `tool-${row.id}`,
        kind: 'tool',
        label: row.tool_type === 'saved_recommendation' && typeof row.entry_data?.title === 'string' ? row.entry_data.title : info.label,
        preview,
        source: t('savedWork.fromSection', { section: info.section }),
        createdAt: row.created_at,
        // Deep link straight back to this entry, not just the tool.
        route: row.tool_type === 'saved_recommendation' && typeof row.entry_data?.route === 'string'
          ? row.entry_data.route
          : info.route.includes('?')
          ? `${info.route}&entryId=${row.id}`
          : `${info.route}?entryId=${row.id}`,
      });
    }


    // 2. Tracks/modules started but not completed.
    const { data: trackProgress } = await (supabase as any)
      .from('user_track_progress')
      .select('id, track_id, is_active, last_active_at, created_at')
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (trackProgress?.length) {
      const trackIds = trackProgress.map((r: any) => r.track_id).filter(Boolean);
      const { data: tracks } = await (supabase as any)
        .from('tracks')
        .select('id, name')
        .in('id', trackIds);
      const { data: completions } = await (supabase as any)
        .from('module_completions')
        .select('module_id')
        .eq('user_id', user.id);
      const completedModuleIds = new Set((completions ?? []).map((c: any) => c.module_id));
      const { data: modules } = await (supabase as any)
        .from('modules')
        .select('id, track_id, title, order_index')
        .in('track_id', trackIds)
        .eq('status', 'published')
        .order('order_index');

      const trackNameById = new Map<string, string>((tracks ?? []).map((row: any) => [row.id as string, (row.name ?? t('savedWork.trackFallback')) as string]));

      for (const progress of trackProgress) {
        const trackModules = (modules ?? []).filter((m: any) => m.track_id === progress.track_id);
        if (!trackModules.length) continue;
        // Only surface tracks with real progress — starting a track and doing
        // nothing should not fill up the list.
        const doneCount = trackModules.filter((m: any) => completedModuleIds.has(m.id)).length;
        if (doneCount === 0) continue;
        if (doneCount === trackModules.length) continue; // track finished — nothing to resume
        const nextModule = trackModules.find((m: any) => !completedModuleIds.has(m.id));

        const trackName = trackNameById.get(progress.track_id) || t('savedWork.trackFallback');
        merged.push({
          id: `track-${progress.id}`,
          kind: 'track',
          label: trackName,
          preview: nextModule ? t('savedWork.continueModule', { module: nextModule.title }) : t('savedWork.continueWhereLeftOff'),
          source: t('savedWork.fromTracks'),
          createdAt: progress.last_active_at || progress.created_at || new Date().toISOString(),
          route: nextModule
            ? `/tracks?trackId=${progress.track_id}&moduleId=${nextModule.id}`
            : `/tracks?trackId=${progress.track_id}`,
        });
      }
    }

    // 3. Journal draft (autosaved, unsaved reflections).
    try {
      const keys = journalDraftKeys(user.id);
      const draftBody = window.localStorage.getItem(keys.body);
      if (draftBody && draftBody.trim().length >= 8) {
        merged.push({
          id: 'journal-draft',
          kind: 'journal',
          label: t('savedWork.journalDraft'),
          preview: draftBody.trim().slice(0, 90),
          source: t('savedWork.fromJournal'),
          createdAt: new Date().toISOString(),
          route: '/journal/new',
        });
      }
    } catch {
      /* localStorage unavailable */
    }

    merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Anything already marked done or removed never comes back, even after a
    // refresh or on another device. Legacy keys stored the full deep link
    // (including the module id), so normalise those to the stable signature.
    const rawResolved = await loadDismissedKeys('saved_work');
    const resolved = new Set<string>();
    for (const key of rawResolved) {
      resolved.add(key);
      const [kind, rest = ''] = key.split('|');
      if (kind === 'track') {
        const trackId = new URLSearchParams(rest.split('?')[1] ?? '').get('trackId');
        if (trackId) resolved.add(`track|${trackId}`);
      }
    }

    // Never show the same thing twice: one entry per destination + label,
    // keeping the most recent one (the list is already newest-first).
    const seen = new Set<string>();
    const deduped = merged.filter((item) => {
      const signature = savedWorkSignature(item);
      if (resolved.has(signature)) return false;
      if (seen.has(signature)) return false;
      seen.add(signature);
      return true;
    });


    setItems(deduped.slice(0, limit));
    setLoading(false);


  }, [user, limit, t]);

  useEffect(() => {
    load();
  }, [load]);

  /** Mark an entry done or remove it from the list. The entry itself is kept. */
  const resolveItem = useCallback(
    async (item: SavedWorkItem, action: 'completed' | 'dismissed') => {
      setItems((prev) => prev.filter((i) => i.id !== item.id));

      // Durable record first — this is what stops it coming back on refresh.
      void recordDismissal('saved_work', savedWorkSignature(item), action);

      if (item.kind === 'journal') {
        if (user) {
          try {
            window.localStorage.removeItem(journalDraftKeys(user.id).body);
            window.localStorage.removeItem(journalDraftKeys(user.id).title);
          } catch {
            /* ignore */
          }
        }
        return;
      }
      if (item.kind === 'track') {
        // The track itself stays active; only this saved-work entry is retired.
        return;
      }
      const id = item.id.replace(/^tool-/, '');
      const patch =
        action === 'completed'
          ? { completed_at: new Date().toISOString() }
          : { dismissed_at: new Date().toISOString() };
      const { error } = await (supabase as any)
        .from('user_tool_entries')
        .update(patch)
        .eq('id', id);
      if (error) {
        console.warn('saved work update failed', error);
      }
    },
    [user],
  );


  return {
    items,
    loading,
    refresh: load,
    markDone: (item: SavedWorkItem) => resolveItem(item, 'completed'),
    remove: (item: SavedWorkItem) => resolveItem(item, 'dismissed'),
  };
}
