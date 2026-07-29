// overwhelm-next-step
// Takes the short list of what a user is carrying right now and returns the
// ONE thing to start with plus ONE small next step. The point is to remove
// decisions from an already overwhelmed person, so the model never asks a
// question back. Deterministic fallback so it always resolves.
import { verifyJwt } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function fallback(items: string[]): { pick: string; step: string; why: string } {
  const pick = items[0] ?? "";
  return {
    pick,
    step: pick
      ? `Spend five minutes on the very first part of "${pick.slice(0, 80)}" — nothing more.`
      : "Take five slow breaths, then do the smallest useful thing in front of you.",
    why: "Starting small is enough. The rest can wait.",
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { data: authData } = await verifyJwt(req.headers.get("Authorization"));
    if (!authData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const rawItems = Array.isArray(body?.items) ? body.items : [];
    const items = rawItems
      .filter((i: unknown) => typeof i === "string")
      .map((i: string) => i.trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 10);

    if (items.length === 0) {
      return new Response(JSON.stringify(fallback([])), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) {
      return new Response(JSON.stringify(fallback(items)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content:
              "You help someone who feels overwhelmed. You DECIDE for them. Choose the single item that most deserves attention first and give one concrete step that takes under ten minutes. Warm, plain English, no questions, no lists, no emoji. Return JSON only: {\"pick\":string,\"step\":string,\"why\":string}. 'why' is one short reassuring sentence.",
          },
          { role: "user", content: `Carrying right now:\n- ${items.join("\n- ")}` },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      return new Response(JSON.stringify(fallback(items)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    let parsed: any = null;
    try {
      parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "null");
    } catch {
      parsed = null;
    }

    const out =
      parsed && typeof parsed.step === "string" && parsed.step.trim()
        ? {
            pick: String(parsed.pick ?? items[0]).slice(0, 200),
            step: String(parsed.step).slice(0, 300),
            why: String(parsed.why ?? "Small is enough right now.").slice(0, 200),
          }
        : fallback(items);

    return new Response(JSON.stringify(out), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("overwhelm-next-step error", err);
    return new Response(JSON.stringify(fallback([])), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
