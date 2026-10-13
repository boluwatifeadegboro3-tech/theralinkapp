import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toolEntryPreview, toolRouteInfo } from '@/lib/toolRoutes';
import { loadDismissedKeys, recordDismissal } from '@/lib/dismissals';

export interface SavedWorkItem {
  id: string;
  kind: 'tool' | 'track' | 'journal' | 'energy_audit' | 'exposure_ladder' | 'thought_challenge' | 'burnout_check' | 'skill';
  label: string;
  preview: string;
  source: string;
  createdAt: string;
  route: string;
}

/**
 * Tools that save to their own dedicated table instead of the shared
 * user_tool_entries table. toolRoutes.ts already has correct MAP entries
 * for these tool_type keys (they're only "dead" from user_tool_entries'
 * point of view) — reused here to resolve each row's label/route/section.
 * None of these tables has a completed_at/dismissed_at column, so every
 * recent row is a candidate; retiring one relies entirely on the existing
 * dismissal-key mechanism below, same as it would for any other item.
 */
const DEDICATED_SOURCES = [
  { table: 'energy_audit_entries', toolTypeKey: 'energy_audit', prefix: 'energy' },
  { table: 'exposure_ladder_items', toolTypeKey: 'exposure_ladder', prefix: 'exposure' },
  { table: 'thought_challenges', toolTypeKey: 'thought_challenge', prefix: 'thought' },
  { table: 'burnout_assessments', toolTypeKey: 'burnout_check', prefix: 'burnout' },
] as const;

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

// Same shortcut as useFocusAreas.ts: an in-memory Map survives in-app
// navigation, a localStorage mirror survives a full/cold page load. Without
// either, this hook always starts from loading=true and ran up to a dozen
// sequential (not parallel) queries below it before first paint — the
// dashboard's slowest-to-settle card. Guarded throughout: private
// browsing / blocked storage must not break the hook, only skip the
// shortcut; load() below still always runs and quietly refreshes it.
const savedWorkCache = new Map<string, SavedWorkItem[]>();
function localCacheKey(userId: string, limit: number) {
  return `theralink_saved_work:${userId}:${limit}`;
}
function readLocalCache(userId: string, limit: number): SavedWorkItem[] | null {
  try {
    const raw = localStorage.getItem(localCacheKey(userId, limit));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedWorkItem[]) : null;
  } catch {
    return null;
  }
}
function writeLocalCache(userId: string, limit: number, value: SavedWorkItem[]) {
  try {
    localStorage.setItem(localCacheKey(userId, limit), JSON.stringify(value));
  } catch {
    // private browsing / storage full / blocked — the hook still works.
  }
}

/** Everything the user started but hasn't finished, deep-linked back to where it can be resumed. */
export function useSavedWork(limit = 50) {
  const { user } = useAuth();
  const { t } = useTranslation('dashboard');
  const cacheKey = user?.id ? `${user.id}:${limit}` : undefined;
  const cached = cacheKey ? savedWorkCache.get(cacheKey) ?? (user ? readLocalCache(user.id, limit) : null) ?? undefined : undefined;
  const [items, setItems] = useState<SavedWorkItem[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);

  const load = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    const existing = savedWorkCache.get(`${user.id}:${limit}`) ?? readLocalCache(user.id, limit);
    if (!existing) setLoading(true);

    const merged: SavedWorkItem[] = [];

    // Independent queries, run in parallel instead of one after another —
    // none of these depend on each other's results.
    const [toolRowsRes, dedicatedResults, practiceLogRes, trackProgressRes, rawResolved] = await Promise.all([
      // 1. Unfinished therapeutic tool entries (covers habit tracker, worry tree, etc).
      (supabase as any)
        .from('user_tool_entries')
        .select('id, tool_type, entry_data, created_at')
        .eq('user_id', user.id)
        .is('completed_at', null)
        .is('dismissed_at', null)
        .order('created_at', { ascending: false })
        .limit(limit * 4),
      // 1b. Tools that save to their own dedicated table (see DEDICATED_SOURCES).
      Promise.all(
        DEDICATED_SOURCES.map((src) => {
          let query = (supabase as any)
            .from(src.table)
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(limit);
          // Only two of the four dedicated tables have a natural "not finished"
          // signal; the other two (energy audits, burnout assessments) are
          // complete the moment they're saved, so every recent row is shown.
          if (src.table === 'thought_challenges') query = query.is('balanced_thought', null);
          if (src.table === 'exposure_ladder_items') query = query.eq('successful_attempts', 0);
          return query;
        }),
      ),
      // 1c. Recently practiced skills.
      (supabase as any)
        .from('skill_practice_log')
        .select('id, skill_id, practiced_at, notes')
        .eq('user_id', user.id)
        .order('practiced_at', { ascending: false })
        .limit(limit * 4),
      // 2. Tracks/modules started but not completed.
      (supabase as any)
        .from('user_track_progress')
        .select('id, track_id, is_active, last_active_at, created_at')
        .eq('user_id', user.id)
        .eq('is_active', true),
      // Dismissal keys don't depend on anything built above.
      loadDismissedKeys('saved_work'),
    ]);

    const toolRows = toolRowsRes.data;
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

    // 1b. Tools that save to their own dedicated table (see DEDICATED_SOURCES).
    for (let i = 0; i < DEDICATED_SOURCES.length; i++) {
      const src = DEDICATED_SOURCES[i];
      const dedicatedRows = dedicatedResults[i]?.data;
      const info = toolRouteInfo(t, src.toolTypeKey);
      for (const row of (dedicatedRows ?? []) as any[]) {
        if (!row.created_at) continue;
        const preview = toolEntryPreview(t, src.toolTypeKey, row).slice(0, 90);
        if (!preview.trim()) continue;
        merged.push({
          id: `${src.prefix}-${row.id}`,
          kind: src.toolTypeKey,
          label: info.label,
          preview,
          source: t('savedWork.fromSection', { section: info.section }),
          createdAt: row.created_at,
          route: info.route.includes('?') ? `${info.route}&entryId=${row.id}` : `${info.route}?entryId=${row.id}`,
        });
      }
    }


    // 1c. Recently practiced skills — not "unfinished" in the same sense as
    // the items above, but the Toolkit's skills are meant to be repeated,
    // and this is the only place a practiced skill can be found again and
    // redone, so it belongs in "saved work" too. One entry per skill
    // (the most recent practice), not one per log row.
    const practiceLogRows = practiceLogRes.data;
    const latestPracticeBySkill = new Map<string, { id: string; practiced_at: string; notes: string | null }>();
    for (const row of (practiceLogRows ?? []) as any[]) {
      if (!row.skill_id || !row.practiced_at || latestPracticeBySkill.has(row.skill_id)) continue;
      latestPracticeBySkill.set(row.skill_id, row);
    }

    // 2. Tracks/modules started but not completed.
    const trackProgress = trackProgressRes.data;
    const trackIds = (trackProgress ?? []).map((r: any) => r.track_id).filter(Boolean);

    // Second stage: these depend on the ids resolved above, but not on each
    // other — still run together instead of one after another.
    const [practicedSkillsRes, tracksRes, completionsRes, modulesRes] = await Promise.all([
      latestPracticeBySkill.size
        ? (supabase as any).from('skill_library').select('id, name').in('id', [...latestPracticeBySkill.keys()])
        : Promise.resolve({ data: [] as any[] }),
      trackProgress?.length
        ? (supabase as any).from('tracks').select('id, name').in('id', trackIds)
        : Promise.resolve({ data: [] as any[] }),
      trackProgress?.length
        ? (supabase as any).from('module_completions').select('module_id').eq('user_id', user.id)
        : Promise.resolve({ data: [] as any[] }),
      trackProgress?.length
        ? (supabase as any).from('modules').select('id, track_id, title, order_index').in('track_id', trackIds).eq('status', 'published').order('order_index')
        : Promise.resolve({ data: [] as any[] }),
    ]);

    if (latestPracticeBySkill.size) {
      const practicedSkills = practicedSkillsRes.data;
      const skillNameById = new Map<string, string>((practicedSkills ?? []).map((row: any) => [row.id as string, row.name as string]));
      for (const [skillId, log] of latestPracticeBySkill.entries()) {
        const name = skillNameById.get(skillId);
        if (!name) continue;
        merged.push({
          id: `skill-${log.id}`,
          kind: 'skill',
          label: name,
          preview: typeof log.notes === 'string' && log.notes.trim() ? log.notes.trim().slice(0, 90) : t('savedWork.practiceAgainPreview'),
          source: t('savedWork.fromSkills'),
          createdAt: log.practiced_at,
          route: `/toolkit?view=skills&openSkill=${skillId}`,
        });
      }
    }

    if (trackProgress?.length) {
      const tracks = tracksRes.data;
      const completions = completionsRes.data;
      const modules = modulesRes.data;
      const completedModuleIds = new Set((completions ?? []).map((c: any) => c.module_id));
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


    const finalItems = deduped.slice(0, limit);
    savedWorkCache.set(`${user.id}:${limit}`, finalItems);
    writeLocalCache(user.id, limit, finalItems);
    setItems(finalItems);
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
      if (
        item.kind === 'energy_audit' ||
        item.kind === 'exposure_ladder' ||
        item.kind === 'thought_challenge' ||
        item.kind === 'burnout_check' ||
        item.kind === 'skill'
      ) {
        // These have no completed_at/dismissed_at column to update — the
        // dismissal record above is the only thing that needs to happen.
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
