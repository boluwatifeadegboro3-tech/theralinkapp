import "../_shared/admin-only-delivery.ts";
import { deliverDuringPause } from "../_shared/quiet-mode.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { isEmailSuppressed } from "../_shared/suppressed-emails.ts";
import { voiceForUser } from "../_shared/email-reader.ts";
import { isTrustedScheduler } from "../_shared/scheduler.ts";
import { afterWarning, INACTIVITY_MONTHS, isInactive, lastSeen } from "../_shared/retention-rules.ts";

// About the account itself, so it is sent even while notifications are paused.
deliverDuringPause();

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** True only when the warning really went out, not when testing mode held it back. */
async function sendWarning(userId: string, email: string, nickname: string | null): Promise<boolean> {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return false;
  const { say, hi, lang, dir } = await voiceForUser(userId);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Theralink <info@theralinkapp.me>",
      to: [email],
      subject: say('Your Theralink account will be deleted in 30 days'),
      html: `<html lang="${lang}" dir="${dir}"><body>
        <p>${hi(nickname ? escapeHtml(String(nickname).slice(0, 50)) : null)}</p>
        <p>${say('Your Theralink account has not been used for over {{months}} months. To protect your privacy, we will permanently delete it in 30 days.', { months: INACTIVITY_MONTHS })}</p>
        <p>${say('If you would like to keep it, sign in within the next 30 days:')} <a href="https://theralinkapp.me">theralinkapp.me</a></p>
        <p style="color:#666;font-size:13px;">${say('Questions?')} info@theralinkapp.me</p>
      </body></html>`,
    }),
  });
  const body = await res.json().catch(() => null);
  return res.ok && body?.id !== "admin-only-suppressed";
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Only our own scheduler or server may run this. The public key never may.
    if (!(await isTrustedScheduler(req))) {
      return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: corsHeaders });
    }

    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

    const now = new Date();
    const inactiveCutoff = new Date(now);
    inactiveCutoff.setMonth(inactiveCutoff.getMonth() - INACTIVITY_MONTHS);

    let warned = 0;
    let kept = 0;
    let purged = 0;
    const errors: string[] = [];

    // Signing in counts as being active, even if the app never recorded more.
    const seenAt = async (id: string, lastActive: string | null) => {
      const { data, error } = await admin.auth.admin.getUserById(id);
      if (error || !data.user) throw new Error("sign-in record not readable");
      return lastSeen(lastActive, data.user.last_sign_in_at);
    };

    // 1. Accounts already warned: keep anyone who came back, delete the rest
    //    once their 30 days are over.
    const { data: warnedAccounts, error: warnedError } = await admin
      .from("profiles")
      .select("id, last_active_at, soft_deleted_at")
      .not("soft_deleted_at", "is", null)
      .limit(500);
    if (warnedError) throw warnedError;

    for (const p of warnedAccounts ?? []) {
      try {
        const next = afterWarning(p.soft_deleted_at, await seenAt(p.id, p.last_active_at), now);
        if (next === "wait") continue;
        if (next === "keep") {
          const { error } = await admin.from("profiles").update({ soft_deleted_at: null }).eq("id", p.id);
          if (error) throw error;
          await admin.from("retention_log").insert({ user_id: p.id, action: "restored" });
          kept += 1;
          continue;
        }
        const { error: rpcErr } = await admin.rpc("cleanup_user_data", { target_user_id: p.id });
        if (rpcErr) throw rpcErr;
        const { error: delErr } = await admin.auth.admin.deleteUser(p.id);
        if (delErr) throw delErr;
        await admin.from("retention_log").insert({ user_id: p.id, action: "hard_purge" });
        purged += 1;
      } catch (e) {
        errors.push(`after warning ${p.id}: ${(e as { message?: string })?.message ?? e}`);
      }
    }

    // 2. Accounts inactive for 24 months: warn first, then start the 30 days.
    //    If the warning could not be sent, nothing starts and tomorrow tries again.
    const { data: inactive, error: inactiveError } = await admin
      .from("profiles")
      .select("id, email, nickname, last_active_at")
      .is("soft_deleted_at", null)
      .not("last_active_at", "is", null)
      .lt("last_active_at", inactiveCutoff.toISOString())
      .limit(200);
    if (inactiveError) throw inactiveError;

    for (const p of inactive ?? []) {
      try {
        if (!isInactive(await seenAt(p.id, p.last_active_at), now)) continue;
        // An address that bounces can never be warned; the 30 days still apply.
        if (p.email && !(await isEmailSuppressed(admin, p.email)) && !(await sendWarning(p.id, p.email, p.nickname))) {
          errors.push(`warning not sent ${p.id}`);
          continue;
        }
        const { error } = await admin.from("profiles").update({ soft_deleted_at: now.toISOString() }).eq("id", p.id);
        if (error) throw error;
        await admin.from("retention_log").insert({
          user_id: p.id,
          action: "soft_delete",
          details: { last_active_at: p.last_active_at },
        });
        warned += 1;
      } catch (e) {
        errors.push(`warning ${p.id}: ${(e as { message?: string })?.message ?? e}`);
      }
    }

    // 3. Cleanup rate_limit rows older than 1 hour
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
    await admin.from("rate_limit").delete().lt("window_start", oneHourAgo);

    return new Response(
      JSON.stringify({ ok: true, warned, kept, purged, errors }),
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
