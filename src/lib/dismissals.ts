import { supabase } from '@/integrations/supabase/client';

/**
 * Durable, per-user record of anything the user has already attended to
 * (marked done, dismissed, or clicked through). Stored server-side so it
 * survives refreshes, new devices and cleared browser storage.
 */
export type DismissalSurface = 'saved_work' | 'intelligence' | 'first_journey';

export async function loadDismissedKeys(surface: DismissalSurface): Promise<Set<string>> {
  const { data, error } = await (supabase as any)
    .from('dismissals')
    .select('item_key')
    .eq('surface', surface);
  if (error) return new Set();
  return new Set(((data ?? []) as any[]).map((r) => String(r.item_key)));
}

/** Each attended-to key with the time it was last attended to. */
export async function loadDismissals(surface: DismissalSurface): Promise<Map<string, string>> {
  const { data, error } = await (supabase as any)
    .from('dismissals')
    .select('item_key, created_at, updated_at')
    .eq('surface', surface);
  if (error) return new Map();
  return new Map(((data ?? []) as any[]).map((r) => [String(r.item_key), String(r.updated_at ?? r.created_at ?? '')]));
}

export async function recordDismissal(
  surface: DismissalSurface,
  itemKey: string,
  resolution: 'completed' | 'dismissed' = 'dismissed',
): Promise<void> {
  const { data: auth } = await supabase.auth.getUser();
  const userId = auth?.user?.id;
  if (!userId) return;
  await (supabase as any)
    .from('dismissals')
    .upsert(
      { user_id: userId, surface, item_key: itemKey, resolution, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,surface,item_key' },
    );
}
