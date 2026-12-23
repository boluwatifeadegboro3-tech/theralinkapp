import "../_shared/admin-only-delivery.ts";
import { deliverDuringPause } from "../_shared/quiet-mode.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { isEmailSuppressed } from "../_shared/suppressed-emails.ts";

// About the account itself, so it is sent even while notifications are paused.
deliverDuringPause();

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Require authenticated admin caller — this endpoint sends real branded email.
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const token = authHeader.replace("Bearer ", "");

    const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claimsData.claims.sub as string;

    // Admin role check (server-side, via has_role security-definer fn).
    const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
    const { data: isAdmin, error: roleErr } = await adminClient.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });
    if (roleErr || !isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Per-user + per-IP rate limit.
    const ipRl = await checkRateLimit(`test-reminder:ip:${ipPrefixFromRequest(req)}`, 5, 60);
    const userRl = await checkRateLimit(`test-reminder:user:${userId}`, 5, 60);
    if (!ipRl.allowed || !userRl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Retry-After": String(Math.max(ipRl.retryAfter, userRl.retryAfter)),
        },
      });
    }

    const { name = "there", variantIndex } = await req.json();
    // Test sends always go to the signed-in admin's own address.
    const email = (claimsData.claims as any).email as string | undefined;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) throw new Error("RESEND_API_KEY not configured");
    if (!email || typeof email !== "string") {
      return new Response(JSON.stringify({ error: "email required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (await isEmailSuppressed(adminClient, email)) {
      return new Response(JSON.stringify({ ok: true, skipped: "suppressed" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Same 14 variants as send-daily-reminder
    const DAILY_VARIANTS = [
      { subject: (n: string) => `${n}, a small moment for you today`, eyebrow: "TODAY'S INVITATION", heading: (n: string) => `Hey ${n}, how are you really doing?`, body: "Not the polite version. The honest one. Take 60 seconds to check in with yourself. no one's watching, no judgement.", highlight: { title: "A 60-second check-in", lines: ["Log your mood", "Notice what you're feeling", "See your week unfold"] }, cta: "Check in now", closing: "Small moments compound. You've got this." },
      { subject: (n: string) => `${n}, your mind deserves a pause`, eyebrow: "REMINDER", heading: (n: string) => `${n}, when did you last breathe. really breathe?`, body: "Between meetings, messages and to-dos, your nervous system rarely gets a break. Two minutes of grounding can shift your whole day.", highlight: { title: "Quick reset tools", lines: ["Box breathing (2 min)", "5-4-3-2-1 grounding", "Sensory walk"] }, cta: "Try a tool", closing: "Calm is a skill. Practice it gently." },
      { subject: () => `Tiny progress is still progress`, eyebrow: "TODAY", heading: (n: string) => `Hi ${n}. one small step today?`, body: "Healing isn't linear and it isn't loud. Often it looks like a single check-in, a moment of honesty, or asking for help.", highlight: { title: "What feels doable today?", lines: ["Write one sentence in your journal", "Read one lesson", "Talk to Thera AI for 5 minutes"] }, cta: "Open Theralink", closing: "Whatever you choose is enough." },
    ];

    const now = new Date();
    const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
    const idx = typeof variantIndex === "number" ? variantIndex % DAILY_VARIANTS.length : dayOfYear % DAILY_VARIANTS.length;
    const variant = DAILY_VARIANTS[idx];

    const heading = variant.heading(name);
    const lines = variant.highlight.lines.map((l) => `<tr><td style="padding-bottom:8px;"><p style="margin:0;font-size:14px;color:#4a4a6a;line-height:1.6;">${l}</p></td></tr>`).join("");

    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head><body style="margin:0;padding:0;background-color:#f4f0f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;"><table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f0f9;padding:40px 20px;"><tr><td align="center"><table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;"><tr><td align="center" style="padding-bottom:24px;"><div style="font-size:52px;font-weight:700;line-height:1;letter-spacing:-2px;color:#7c5cbf;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">Theralink</div></td></tr><tr><td style="background-color:#ffffff;border-radius:16px;padding:40px 36px;box-shadow:0 2px 12px rgba(124,92,191,0.08);"><p style="margin:0 0 12px;font-size:12px;font-weight:700;color:#7c5cbf;text-transform:uppercase;letter-spacing:1px;">${variant.eyebrow}</p><h1 style="margin:0 0 20px;font-size:22px;font-weight:700;color:#1a1a2e;line-height:1.3;">${heading}</h1><p style="margin:0 0 24px;font-size:15px;line-height:1.7;color:#4a4a6a;">${variant.body}</p><table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f0f9;border-radius:12px;padding:20px;margin-bottom:28px;"><tr><td style="padding-bottom:12px;"><p style="margin:0;font-size:13px;font-weight:600;color:#7c5cbf;text-transform:uppercase;letter-spacing:0.5px;">${variant.highlight.title}</p></td></tr>${lines}</table><table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding-bottom:24px;"><a href="https://theralinkapp.lovable.app" style="display:inline-block;background-color:#7c5cbf;color:#ffffff;padding:14px 36px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px;">${variant.cta} →</a></td></tr></table><p style="margin:0;font-size:14px;line-height:1.7;color:#888;text-align:center;">${variant.closing}</p></td></tr><tr><td style="padding-top:24px;"><p style="margin:0;font-size:12px;color:#aaa;text-align:center;line-height:1.6;">You're receiving this as a Theralink test email.</p></td></tr></table></td></tr></table></body></html>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
      body: JSON.stringify({
        from: "Theralink <info@theralinkapp.me>",
        to: [email],
        subject: `[Sample] ${variant.subject(name)}`,
        html,
      }),
    });

    const text = await res.text();
    return new Response(JSON.stringify({ ok: res.ok, status: res.status, response: text, variantIndex: idx }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("send-test-reminder error", e);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
