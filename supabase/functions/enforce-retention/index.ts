import "../_shared/admin-only-delivery.ts";
import { deliverDuringPause } from "../_shared/quiet-mode.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { isEmailSuppressed } from "../_shared/suppressed-emails.ts";

// About the account itself, so it is sent even while notifications are paused.
deliverDuringPause();

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const INACTIVITY_MONTHS = 24;
const GRACE_DAYS = 30;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Only callable with the service-role key or a dedicated CRON_SECRET header.
    // The public anon key is explicitly rejected. it is embedded in the client bundle.
    const cronSecret = Deno.env.get("CRON_SECRET");
    const provided = req.headers.get("x-cron-secret");
    const authHeader = req.headers.get("Authorization") || "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const isCron = cronSecret && provided === cronSecret;
    const isService = authHeader === `Bearer ${serviceKey}`;
    if (!isCron && !isService) {
      return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: corsHeaders });
    }

    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

    const now = new Date();
    const inactiveCutoff = new Date(now);
    inactiveCutoff.setMonth(inactiveCutoff.getMonth() - INACTIVITY_MONTHS);
    const purgeCutoff = new Date(now);
    purgeCutoff.setDate(purgeCutoff.getDate() - GRACE_DAYS);

    let soft = 0;
    let purged = 0;
    const errors: string[] = [];

    // 1. Soft-delete profiles inactive for INACTIVITY_MONTHS
    const { data: toSoftDelete } = await admin
      .from("profiles")
      .select("id, email, nickname, last_active_at")
      .is("soft_deleted_at", null)
      .not("last_active_at", "is", null)
      .lt("last_active_at", inactiveCutoff.toISOString())
      .limit(500);

    if (toSoftDelete) {
      for (const p of toSoftDelete) {
        const { error } = await admin
          .from("profiles")
          .update({ soft_deleted_at: now.toISOString() })
          .eq("id", p.id);
        if (error) {
          errors.push(`soft-delete ${p.id}: ${error.message}`);
          continue;
        }
        await admin.from("retention_log").insert({
          user_id: p.id,
          action: "soft_delete",
          details: { last_active_at: p.last_active_at },
        });
        soft += 1;

        // Final warning email
        const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
        if (RESEND_API_KEY && p.email && await isEmailSuppressed(admin, p.email)) {
          console.warn("retention email skipped, recipient suppressed", { user_id: p.id });
        } else if (RESEND_API_KEY && p.email) {
          try {
            await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
              body: JSON.stringify({
                from: "Theralink <info@theralinkapp.me>",
                to: [p.email],
                subject: "Your Theralink account will be deleted in 30 days",
                html: `<p>Hi${p.nickname ? " " + String(p.nickname).slice(0, 50).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;') : ""},</p>
                <p>Your Theralink account has been inactive for over ${INACTIVITY_MONTHS} months. To protect your privacy, we will permanently delete it in 30 days.</p>
                <p>If you'd like to keep it, simply sign in at <a href="https://theralinkapp.me">theralinkapp.me</a> within the next 30 days.</p>
                <p style="color:#888;font-size:13px;">Questions: info@theralinkapp.me</p>`,
              }),
            });
          } catch (e) {
            console.warn("retention email failed", e);
          }
        }
      }
    }

    // 2. Hard-delete profiles past grace period
    const { data: toPurge } = await admin
      .from("profiles")
      .select("id")
      .not("soft_deleted_at", "is", null)
      .lt("soft_deleted_at", purgeCutoff.toISOString())
      .limit(200);

    if (toPurge) {
      for (const p of toPurge) {
        const { error: rpcErr } = await admin.rpc("cleanup_user_data", { target_user_id: p.id });
        if (rpcErr) {
          errors.push(`cleanup ${p.id}: ${rpcErr.message}`);
          continue;
        }
        const { error: delErr } = await admin.auth.admin.deleteUser(p.id);
        if (delErr) {
          errors.push(`auth delete ${p.id}: ${delErr.message}`);
          continue;
        }
        await admin.from("retention_log").insert({
          user_id: p.id,
          action: "hard_purge",
        });
        purged += 1;
      }
    }

    // 3. Cleanup rate_limit rows older than 1 hour
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
    await admin.from("rate_limit").delete().lt("window_start", oneHourAgo);

    return new Response(
      JSON.stringify({ ok: true, soft_deleted: soft, purged, errors }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("enforce-retention error:", err);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
