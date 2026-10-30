import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_check_ins",
  title: "List check-ins",
  description: "List the signed-in user's recent check-ins with mood, stress, energy, sleep and what they wrote.",
  inputSchema: {
    limit: z.number().int().min(1).max(50).default(10).describe("Maximum number of check-ins to return, newest first."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("check_ins")
      .select("id, created_at, entry_type, mood_int, stress_int, energy_level_int, sleep_quality_int, one_sentence, reflection, carrying_tag, mood_words, feeling_tags")
      .eq("is_demo", false)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    const checkIns = (data ?? []).map((row) => ({
      id: row.id,
      date: row.created_at,
      type: row.entry_type,
      mood: row.mood_int,
      stress: row.stress_int,
      energy: row.energy_level_int,
      sleep: row.sleep_quality_int,
      oneSentence: row.one_sentence,
      reflection: row.reflection,
      carrying: row.carrying_tag,
      moodWords: row.mood_words ?? [],
      feelingTags: row.feeling_tags ?? [],
    }));
    return {
      content: [{ type: "text", text: checkIns.length === 0 ? "No check-ins yet." : JSON.stringify(checkIns) }],
      structuredContent: { checkIns },
    };
  },
});
