import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_reflections",
  title: "List reflections",
  description: "List the signed-in user's recent written reflections with their questions and answers.",
  inputSchema: {
    limit: z.number().int().min(1).max(50).default(10).describe("Maximum number of reflections to return, newest first."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("reflections")
      .select("id, created_at, title, q1, a1, q2, a2, mood_at_time")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    const reflections = (data ?? []).map((row) => ({
      id: row.id,
      date: row.created_at,
      title: row.title,
      question: row.q1,
      answer: row.a1,
      followUpQuestion: row.q2,
      followUpAnswer: row.a2,
      moodAtTime: row.mood_at_time,
    }));
    return {
      content: [{ type: "text", text: reflections.length === 0 ? "No reflections yet." : JSON.stringify(reflections) }],
      structuredContent: { reflections },
    };
  },
});
