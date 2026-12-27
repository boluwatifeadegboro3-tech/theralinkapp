import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { invokeAppEmail } from "../_shared/send-app-email.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

    const title = "Connection request update";
    const sentence = type === "accepted" ? "{{name}} accepted your connection request." : "{{name}} declined your connection request.";
    const clientName = callerProfile?.nickname || "A client";

    // Email is best-effort: invokeAppEmail logs a failure and never throws.
    let emailed = false;
    if (profile.email) {
      const { error: mailError } = await invokeAppEmail({
        body: {
          templateName: "app-notification",
          recipientEmail: profile.email,
          idempotencyKey: `connection-response-${rel.id}-${type}-${new Date().toISOString().slice(0, 10)}`,
          templateData: { title, body: sentence, values: { name: clientName }, url: "https://theralinkapp.me/therapist?tab=clients" },
        },
      });
      emailed = !mailError;
    }

    // In-app notification (source of truth — always succeeds)
    await supabase.from("notifications").insert({
      user_id: therapistId,
      kind: "connection_response",
      title,
      body: sentence.replace("{{name}}", clientName),
      emailed_at: emailed ? new Date().toISOString() : null, // otherwise the email sweep sends it
      route: "/therapist?tab=clients",
    });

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
