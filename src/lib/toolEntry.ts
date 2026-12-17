import type { Json } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { markToolWorkSaved } from "@/lib/toolWorkSaved";
import { noticeWriting } from '@/lib/crisisWatch';

/**
 * Single write path for user_tool_entries, used by every Toolkit exercise
 * and Moment flow that persists what someone wrote. Snapshots the current
 * "share my Toolkit & Moments activity with my therapist" preference onto
 * the row at save time -- the same pattern check_ins and captured_moments
 * already use. A row's sharing state reflects consent at the moment it was
 * written, not a value read dynamically later, so changing the preference
 * afterwards never reshares or re-hides anything already saved.
 */

// In-memory per-user cache so a write doesn't cost an extra round trip to
// user_preferences every time -- these saves happen on nearly every Toolkit
// exercise and Moment flow, the most frequent write path in the app.
// Invalidated explicitly by useAiConsent when the preference changes, and
// naturally cleared on a full page reload (a stale positive here only
// risks a slightly-late opt-out taking effect on the very next save, never
// the other direction, since the default is false).
const sharingPrefCache = new Map<string, boolean>();

export function invalidateToolkitSharingPrefCache(userId: string) {
  sharingPrefCache.delete(userId);
}

async function getToolkitSharingPref(userId: string): Promise<boolean> {
  const cached = sharingPrefCache.get(userId);
  if (cached !== undefined) return cached;
  try {
    const { data } = await supabase
      .from("user_preferences")
      .select("ai_toolkit_sharing_enabled")
      .eq("user_id", userId)
      .maybeSingle();
    const value = data?.ai_toolkit_sharing_enabled === true;
    sharingPrefCache.set(userId, value);
    return value;
  } catch {
    // No row / transient failure -- opt-in default means false, never
    // silently share because a preference lookup failed.
    return false;
  }
}

export interface SaveToolEntryParams {
  userId: string;
  toolType: string;
  entryData: object;
  /** Pass to mark the entry done at save time (see Toolkit completion
   * tracking). Omit for an in-progress / partial save. */
  completedAt?: string;
  /** True only for a practice stopped before the end; it then stays in Saved Work. */
  inProgress?: boolean;
}

/** Returns the same shape a direct `.from('user_tool_entries').insert()`
 * call did, so call sites can migrate with a minimal diff. */
export async function saveToolEntry({ userId, toolType, entryData, completedAt, inProgress }: SaveToolEntryParams) {
  const isSharedWithTherapist = await getToolkitSharingPref(userId);
  const result = await supabase.from("user_tool_entries").insert({
    user_id: userId,
    tool_type: toolType,
    entry_data: entryData as Json,
    is_shared_with_therapist: isSharedWithTherapist,
    ...(inProgress ? {} : { completed_at: completedAt ?? new Date().toISOString() }),
  }).select("id");
  if (!result.error && typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(TOOL_ENTRY_SAVED, { detail: { toolType } }));
    markToolWorkSaved();
    noticeWriting(entryData);
  }
  return result;
}

/** Fired after any Toolkit/Moment save succeeds; Today's Focus uses it to finish the open step. */
export const TOOL_ENTRY_SAVED = "theralink:tool-entry-saved";
