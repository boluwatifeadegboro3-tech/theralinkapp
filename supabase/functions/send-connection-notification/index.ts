import "../_shared/admin-only-delivery.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { isEmailSuppressed } from "../_shared/suppressed-emails.ts";

const resendApiKey = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Require authenticated caller (the client acting on the connection request)
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const anon = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false } });
    const { data: claims, error: claimsErr } = await anon.auth.getClaims(
      authHeader.replace("Bearer ", ""),
    );
    if (claimsErr || !claims?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const callerId = claims.claims.sub as string;

    // Rate limit (per-user + per-IP)
    const ipPrefix = ipPrefixFromRequest(req);
    const rl = await checkRateLimit(`send-connection-notification:user:${callerId}`, 10, 3600);
    const rlIp = await checkRateLimit(`send-connection-notification:ip:${ipPrefix}`, 30, 3600);
    if (!rl.allowed || !rlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Retry-After": String(Math.max(rl.retryAfter, rlIp.retryAfter)),
        },
      });
    }

    const { therapistId, type } = await req.json();
    if (!therapistId || (type !== "accepted" && type !== "declined")) {
      return new Response(JSON.stringify({ error: "Bad request" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

    // Verify the caller actually has a relationship with this therapist
    const { data: rel } = await supabase
      .from("therapist_clients")
      .select("id")
      .eq("therapist_user_id", therapistId)
      .eq("client_user_id", callerId)
      .maybeSingle();

    if (!rel) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch therapist and caller profiles from DB (do not trust client-supplied names)
    const [{ data: profile, error }, { data: callerProfile }] = await Promise.all([
      supabase.from("profiles").select("email, nickname").eq("id", therapistId).single(),
      supabase.from("profiles").select("nickname").eq("id", callerId).single(),
    ]);

    if (error || !profile) throw new Error("Therapist not found");

    const therapistNickname = escapeHtml(profile.nickname || "Therapist");
    const clientNickname = escapeHtml(callerProfile?.nickname || "A client");
    const subject = "Connection Request Update";
    const action = type === "accepted" ? "accepted your connection request" : "declined your connection request";
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #6366f1;">Theralink</h1>
        <h2>Connection Request Update</h2>
        <p>Hi ${therapistNickname},</p>
        <p>${clientNickname} has <strong>${action}</strong> on Theralink.</p>
        ${type === "accepted"
          ? `<p>You can now message and work with this client through your therapist portal.</p>
             <div style="margin: 24px 0;">
               <a href="https://theralinkapp.lovable.app/therapist" style="background:#6366f1;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;">Go to Therapist Portal</a>
             </div>`
          : `<p>If you have any questions, please contact support.</p>`
        }
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
        <p style="color:#999;font-size:12px;">This email was sent by Theralink.</p>
      </div>`;

    // In-app notification (source of truth — always succeeds)
    await supabase.from("notifications").insert({
      user_id: therapistId,
      kind: "connection_response",
      title: "Connection request update",
      body: `${callerProfile?.nickname || "A client"} ${type === "accepted" ? "accepted" : "declined"} your connection request.`,
      route: "/therapist?tab=clients",
    });

    // Email is best-effort — don't fail the request if Resend rejects
    // (e.g. unverified domain in test mode).
    if (resendApiKey && await isEmailSuppressed(supabase, profile.email)) {
      console.warn("send-connection-notification recipient is suppressed, skipping email", { therapistId });
    } else if (resendApiKey) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Theralink <info@theralinkapp.me>",
            to: [profile.email],
            subject,
            html,
          }),
        });
        if (!res.ok) {
          const errText = await res.text();
          console.warn("send-connection-notification resend non-ok", errText);
        }
      } catch (mailErr) {
        console.warn("send-connection-notification email error", mailErr);
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (err) {
    console.error("send-connection-notification error", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
