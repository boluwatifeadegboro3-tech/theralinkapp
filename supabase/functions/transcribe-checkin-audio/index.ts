// Edge function: transcribe-checkin-audio
// Receives a base64 audio blob from the client and forwards it to Lovable AI
// (OpenAI-compatible /v1/audio/transcriptions) for speech-to-text.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { requireAiConsent } from "../_shared/ai-consent.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    // Require a verified Supabase JWT — this endpoint calls a paid AI gateway.
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const token = authHeader.slice(7);
    const authClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false } },
    );
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    const userId = claimsData?.claims?.sub as string | undefined;
    if (claimsError || !userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Per-user + per-IP rate limits to prevent AI-credit abuse.
    const ipPrefix = ipPrefixFromRequest(req);
    const rlUser = await checkRateLimit(`transcribe-checkin-audio:user:${userId}`, 30, 3600);
    const rlIp = await checkRateLimit(`transcribe-checkin-audio:ip:${ipPrefix}`, 60, 3600);
    if (!rlUser.allowed || !rlIp.allowed) {
      const retryAfter = Math.max(rlUser.retryAfter, rlIp.retryAfter);
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(retryAfter) },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "missing_api_key" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // authClient above has no RLS-authenticated session (persistSession:
    // false, no forwarded Authorization header), so the consent read needs
    // its own service-role client.
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const consentDenied = await requireAiConsent(admin, userId, "ai", corsHeaders);
    if (consentDenied) return consentDenied;

    const body = await req.json().catch(() => ({}));
    const b64 = String(body?.audio_base64 || "");
    const mime = String(body?.mime || "audio/webm");
    const ext = String(body?.ext || "webm").replace(/[^a-z0-9]/gi, "").slice(0, 5) || "webm";

    if (!b64) {
      return new Response(JSON.stringify({ error: "missing_audio" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const bytes = b64ToBytes(b64);
    if (bytes.byteLength < 1500) {
      return new Response(JSON.stringify({ text: "" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (bytes.byteLength > 20 * 1024 * 1024) {
      return new Response(JSON.stringify({ error: "audio_too_large" }), {
        status: 413,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const file = new File([bytes], `recording.${ext}`, { type: mime });
    const fd = new FormData();
    fd.append("file", file);
    fd.append("model", "openai/gpt-4o-mini-transcribe");

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}` },
      body: fd,
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      console.error("transcribe gateway error", resp.status, errText);
      return new Response(JSON.stringify({ error: "transcription_failed", status: resp.status, detail: errText.slice(0, 300) }), {
        status: resp.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await resp.json();
    const text = typeof data?.text === "string" ? data.text : "";
    return new Response(JSON.stringify({ text }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("transcribe-checkin-audio error", e);
    return new Response(JSON.stringify({ error: "internal_error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
