import type { Json } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { markToolWorkSaved } from "@/lib/toolWorkSaved";
import { noticeWriting } from '@/lib/crisisWatch';

/**
 * Single write path for user_tool_entries, used by every Toolkit exercise
 * and Moment flow that persists what someone wrote. Whether the entry is
 * visible to the person's therapist is decided by the database when it is
 * saved (share_new_entry_by_default: on unless the person turned off
 * "Practices and writing" on their Privacy screen), so it is not sent here.
 */

export interface SaveToolEntryParams {
  userId: string;
  toolType: string;
  entryData: object;
  /** Pass to mark the entry done at save time (see Toolkit completion
   * tracking). Omit for an in-progress / partial save. */
  completedAt?: string;
  /** True only for a practice stopped before the end; it then stays in Saved Work. */
  inProgress?: boolean;
  /** When to ask how it went; the database sends that notification. */
  followUpAt?: Date | null;
}

/** An exercise's title is ours ("What helps when I hear voices"), so the crisis check must not read it as theirs. */
function ownWords(entryData: object): object {
  return 'answers' in entryData && 'title' in entryData ? { ...entryData, title: undefined } : entryData;
}

/** Returns the same shape a direct `.from('user_tool_entries').insert()`
 * call did, so call sites can migrate with a minimal diff. */
export async function saveToolEntry({ userId, toolType, entryData, completedAt, inProgress, followUpAt }: SaveToolEntryParams) {
  const result = await supabase.from("user_tool_entries").insert({
    user_id: userId,
    tool_type: toolType,
    entry_data: entryData as Json,
    ...(inProgress ? {} : { completed_at: completedAt ?? new Date().toISOString() }),
    ...(followUpAt ? { follow_up_at: followUpAt.toISOString() } : {}),
  }).select("id");
  if (!result.error && typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(TOOL_ENTRY_SAVED, { detail: { toolType } }));
    markToolWorkSaved();
    noticeWriting(ownWords(entryData));
  }
  return result;
}

/** Adds to an entry already saved: the second part of an exercise, or a new time for it. */
export async function updateToolEntry(id: string, { toolType, entryData, done, followUpAt }: { toolType: string; entryData: object; done: boolean; followUpAt?: Date | null }) {
  const result = await supabase.from("user_tool_entries").update({
    entry_data: entryData as Json,
    updated_at: new Date().toISOString(),
    completed_at: done ? new Date().toISOString() : null,
    ...(followUpAt ? { follow_up_at: followUpAt.toISOString(), follow_up_sent_at: null } : {}),
  }).eq("id", id).select("id");
  // No row back means nothing was changed, which is a failure to the person.
  const error = result.error ?? (result.data?.length ? null : new Error("not found"));
  if (!error) {
    window.dispatchEvent(new CustomEvent(TOOL_ENTRY_SAVED, { detail: { toolType } }));
    markToolWorkSaved();
    noticeWriting(ownWords(entryData));
  }
  return { error };
}

/** Fired after any Toolkit/Moment save succeeds; Today's Focus uses it to finish the open step. */
export const TOOL_ENTRY_SAVED = "theralink:tool-entry-saved";
