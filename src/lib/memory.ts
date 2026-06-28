import { supabase } from "@/integrations/supabase/client";

/**
 * Fire-and-forget call to the extract-memory-facts edge function.
 * Never blocks the UI and never throws. Safe to call from any save path.
 */
export function rememberFromText(input: {
  text: string;
  source_type: "journal" | "check_in" | "reflection" | "thera_chat" | "spiral" | "tool_entry";
  source_id?: string;
}) {
  if (!input.text || input.text.trim().length < 12) return;
  // Defer to next tick so it never blocks the save callsite.
  setTimeout(() => {
    supabase.functions
      .invoke("extract-memory-facts", { body: input })
      .catch((e) => console.warn("[memory] extract failed", e));
  }, 0);
}
