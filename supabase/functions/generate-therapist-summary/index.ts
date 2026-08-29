
import { verifyJwt } from "../_shared/auth.ts";// generate-therapist-summary
import { requireAiConsent, getAiConsent, consentAllows } from "../_shared/ai-consent.ts";
// Called by therapist client-detail view. Produces an evidence-backed summary
// of a client for the therapist to review before a session. Cached per client
// per day via pre_session_digests table when available; otherwise returns
// live.
//
// Guardrails: only aggregates data the therapist is already authorized to see
// via the therapist_clients relationship. Never invents outcomes.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { buildUserContext, renderContextForPrompt } from "../_shared/user-context.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: userData } = await verifyJwt(req.headers.get('Authorization'));
    const therapistId = userData?.user?.id;
    if (!therapistId) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { client_id } = await req.json().catch(() => ({} as any));
    if (!client_id) {
      return new Response(JSON.stringify({ error: "missing client_id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Authorization: therapist must be linked to this client.
    const { data: link } = await admin
      .from("therapist_clients")
      .select("id")
      .eq("therapist_id", therapistId)
      .eq("client_id", client_id)
      .maybeSingle();
    if (!link) {
      return new Response(JSON.stringify({ error: "forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const clientConsent = await getAiConsent(admin, client_id);
    if (!consentAllows(clientConsent, "therapist_sharing")) {
      return new Response(JSON.stringify({
        declined: true,
        reason: "client_ai_sharing_disabled",
        message: "This client has turned off automatic AI summaries. Ask them directly for an update.",
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const ctx = await buildUserContext(admin, client_id, { reason: "therapist_pre_session_summary" });

    // Wellbeing dimensions snapshot.
    const { data: dims } = await admin
      .from("wellbeing_dimensions")
      .select("dimension, status_score, direction, confidence, signal_count, last_updated_at")
      .eq("user_id", client_id);

    // Deterministic themes/challenges/improvements pulled from dims + intel.
    const improvements = (dims ?? [])
      .filter((d: any) => d.direction === "improving")
      .map((d: any) => `${d.dimension} improving (score ${d.status_score ?? "-"})`);
    const challenges = (dims ?? [])
      .filter((d: any) => d.direction === "worsening")
      .map((d: any) => `${d.dimension} worsening (score ${d.status_score ?? "-"})`);
    const themes = ctx.intelligence?.dominant_tags_30d?.slice(0, 5).map((t) => t.tag) ?? [];

    const summary = {
      client_id,
      generated_at: new Date().toISOString(),
      trends: {
        mood: ctx.intelligence?.mood_trend_14d ?? null,
        stress: ctx.intelligence?.stress_trend_14d ?? null,
        sleep: ctx.intelligence?.sleep_trend_14d ?? null,
      },
      themes,
      improvements,
      challenges,
      recent_reflections: ctx.recent_journal_themes.map((r) => r.title).filter(Boolean).slice(0, 5),
      dimensions: dims ?? [],
      context_prompt: renderContextForPrompt(ctx),
    };

    return new Response(JSON.stringify({ ok: true, summary }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("[generate-therapist-summary] error", e);
    return new Response(JSON.stringify({ error: e?.message ?? "unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
