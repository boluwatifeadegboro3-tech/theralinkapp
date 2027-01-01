import type {} from "./ai-gateway/models.d.ts";
import { streamMessage, GatewayError } from "npm:@lovable.dev/ai-gateway@0.4.1";

/** One streamed request, consumed to completion, telling `onText` what has come so far; never replay an ambiguous outcome. */
export async function opusText(system: string, content: string, onText?: (soFar: string) => void): Promise<string> {
  try {
    const stream = await streamMessage({
      model: "anthropic/claude-opus-5-6",
      // Messages requires an output budget; this is room, not a desired reply length.
      max_tokens: 16384,
      system,
      messages: [{ role: "user", content }],
    });
    let text = "";
    let stopReason: string | null = null;
    let completed = false;
    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") { text += event.delta.text; onText?.(text); }
      if (event.type === "message_delta") stopReason = event.delta.stop_reason ?? null;
      if (event.type === "message_stop") completed = true;
    }
    if (!completed || stopReason !== "end_turn") throw new Error("Incomplete or refused AI reply");
    return text.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  } catch (error) {
    // Log only operational identifiers, never personal prompts or replies.
    if (error instanceof GatewayError) console.warn("Opus unavailable", error.code, error.httpStatus, error.ids);
    throw error;
  }
}
