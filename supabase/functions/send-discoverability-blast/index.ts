import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { checkRateLimit } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

    // Admin-only auth (mirror send-credential-notification pattern)
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const authClient = createClient(supabaseUrl, anonKey);
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    const userId = claimsData?.claims?.sub as string | undefined;
    if (claimsError || !userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const admin = createClient(supabaseUrl, serviceKey);
    const { data: roleRow } = await admin
      .from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const rl = await checkRateLimit(`send-discoverability-blast:user:${userId}`, 5, 3600);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const body = await req.json().catch(() => ({}));
    const dryRun: boolean = body?.dry_run === true;

    // Eligible therapists: intent_role=therapist, discoverable=false, has email
    const { data: therapists, error } = await admin
      .from("profiles")
      .select("id, email, nickname, lifecycle_email_state, discoverable, intent_role")
      .eq("intent_role", "therapist")
      .eq("discoverable", false)
      .not("email", "is", null);
    if (error) throw error;

    const eligible = (therapists ?? []).filter((t: any) => !!t.email);

    if (dryRun) {
      return new Response(
        JSON.stringify({ ok: true, eligible: eligible.length, queued: 0, skipped: 0, dry_run: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let queued = 0;
    let skipped = 0;
    const TEMPLATE = "therapist-discoverability-nudge";

    for (const t of eligible) {
      try {
        const { error: invokeErr } = await invokeAppEmail({
          body: {
            templateName: TEMPLATE,
            recipientEmail: t.email,
            // Idempotency: unique per therapist for this blast. re-clicking won't resend
            idempotencyKey: `discoverability-blast-${t.id}`,
            templateData: { therapistFirstName: t.nickname ?? undefined },
          },
        });
        if (invokeErr) { skipped++; continue; }
        const state = (t.lifecycle_email_state ?? {}) as Record<string, string>;
        await admin
          .from("profiles")
          .update({ lifecycle_email_state: { ...state, [TEMPLATE]: new Date().toISOString() } } as any)
          .eq("id", t.id);
        queued++;
        // tiny delay to avoid hammering the queue endpoint
        await new Promise((r) => setTimeout(r, 50));
      } catch {
        skipped++;
      }
    }

    return new Response(
      JSON.stringify({ ok: true, eligible: eligible.length, queued, skipped }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("[send-discoverability-blast]", e);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
