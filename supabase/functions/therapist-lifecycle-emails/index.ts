// Cron-driven dispatcher for therapist lifecycle nudges.
// Sends:
//   - therapist-walkthrough-offer ~24h after signup, if no client invited
//   - therapist-stuck-checkin     ~7 days after signup, if no client invited
// Idempotent: marks profiles.lifecycle_email_state so each template is sent once.
import { invokeAppEmail } from '../_shared/send-app-email.ts'

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const cronSecret = Deno.env.get("CRON_SECRET");
  const provided = req.headers.get("x-cron-secret");
  const authHeader = req.headers.get("Authorization") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const isCron = cronSecret && provided === cronSecret;
  const isService = serviceKey && authHeader === `Bearer ${serviceKey}`;
  if (!isCron && !isService) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? Deno.env.get("VITE_SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    // Find therapist profiles with no real client invited and a missing lifecycle email.
    // We rely on user_roles to identify therapists.
    const { data: therapists, error } = await supabase
      .from("profiles")
      .select(
        "id, email, nickname, created_at, lifecycle_email_state, onboarding_completed, intent_role, discoverable",
      )
      .eq("intent_role", "therapist")
      .limit(500);

    if (error) throw error;

    const now = Date.now();
    let sent24 = 0;
    let sent7d = 0;
    let sentDiscoverability = 0;

    for (const t of therapists ?? []) {
      if (!t.email) continue;
      const ageMs = now - new Date(t.created_at).getTime();
      const ageHours = ageMs / (1000 * 60 * 60);
      const state = (t.lifecycle_email_state ?? {}) as Record<string, string>;

      // Check if therapist has invited any client (real or external)
      const [{ count: realCount }, { count: extCount }] = await Promise.all([
        supabase
          .from("therapist_clients")
          .select("id", { count: "exact", head: true })
          .eq("therapist_user_id", t.id)
          .eq("is_demo", false),
        supabase
          .from("external_clients")
          .select("id", { count: "exact", head: true })
          .eq("therapist_user_id", t.id)
          .eq("is_demo", false),
      ]);
      const hasInvited = (realCount ?? 0) + (extCount ?? 0) > 0;
      if (hasInvited) continue;

      const trySend = async (
        template:
          | "therapist-walkthrough-offer"
          | "therapist-stuck-checkin"
          | "therapist-discoverability-nudge",
      ) => {
        if (state[template]) return false;
        const { error: invokeErr } = await invokeAppEmail({
            headers: { "x-cron-secret": Deno.env.get("CRON_SECRET") ?? "" },
            body: {
              templateName: template,
              recipientEmail: t.email,
              idempotencyKey: `${template}-${t.id}`,
              templateData: { therapistFirstName: t.nickname ?? undefined },
            },
          },
        );
        if (invokeErr) return false;
        await supabase
          .from("profiles")
          .update({
            lifecycle_email_state: { ...state, [template]: new Date().toISOString() },
          })
          .eq("id", t.id);
        return true;
      };

      if (ageHours >= 24 && ageHours < 24 * 6) {
        if (await trySend("therapist-walkthrough-offer")) sent24++;
      } else if (ageHours >= 24 * 7) {
        if (await trySend("therapist-stuck-checkin")) sent7d++;
      }

      // Independent: discoverability nudge after 3 days if listing is still off.
      if (ageHours >= 24 * 3 && (t as any).discoverable === false) {
        if (await trySend("therapist-discoverability-nudge")) sentDiscoverability++;
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        walkthrough_sent: sent24,
        stuck_sent: sent7d,
        discoverability_sent: sentDiscoverability,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : String(e) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
