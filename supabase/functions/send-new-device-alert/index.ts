import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function ipPrefix(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for") || "";
  const ip = fwd.split(",")[0].trim();
  if (!ip) return "unknown";
  if (ip.includes(".")) {
    const p = ip.split(".");
    return p.length >= 2 ? `${p[0]}.${p[1]}` : ip;
  }
  const p = ip.split(":");
  return p.length >= 2 ? `${p[0]}:${p[1]}` : ip;
}

function summariseUA(ua: string): string {
  if (!ua) return "Unknown browser";
  // Very small heuristic: extract OS + browser families.
  const browser =
    /Edg\//.test(ua) ? "Edge" :
    /Chrome\//.test(ua) ? "Chrome" :
    /Firefox\//.test(ua) ? "Firefox" :
    /Safari\//.test(ua) ? "Safari" : "Browser";
  const os =
    /Windows/.test(ua) ? "Windows" :
    /Mac OS X|Macintosh/.test(ua) ? "macOS" :
    /Android/.test(ua) ? "Android" :
    /iPhone|iPad/.test(ua) ? "iOS" :
    /Linux/.test(ua) ? "Linux" : "device";
  return `${browser} on ${os}`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Verify JWT in code (project rule)
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }

    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(url, anonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false },
    });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }

    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

    const userAgent = req.headers.get("user-agent") || "";
    const prefix = ipPrefix(req);
    const deviceHash = await sha256Hex(`${user.id}:${userAgent}:${prefix}`);

    // Check if known
    const { data: existing } = await admin
      .from("known_devices")
      .select("id")
      .eq("user_id", user.id)
      .eq("device_hash", deviceHash)
      .maybeSingle();

    if (existing) {
      // Bump last_seen_at and exit silently.
      await admin
        .from("known_devices")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("id", existing.id);
      return new Response(JSON.stringify({ ok: true, known: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // First time: insert + send email
    await admin.from("known_devices").insert({
      user_id: user.id,
      device_hash: deviceHash,
      user_agent: userAgent.slice(0, 500),
      ip_prefix: prefix,
    });

    // Fetch email & nickname
    const { data: profile } = await admin
      .from("profiles")
      .select("email, nickname")
      .eq("id", user.id)
      .maybeSingle();

    const email = profile?.email || user.email;
    if (!email) {
      return new Response(JSON.stringify({ ok: true, known: false, emailed: false }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      console.warn("RESEND_API_KEY not configured — skipping new-device email");
      return new Response(JSON.stringify({ ok: true, known: false, emailed: false }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const device = summariseUA(userAgent);
    const greeting = profile?.nickname ? `Hi ${profile.nickname},` : "Hi,";
    const html = `
<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#f7f7f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f7f7f5;padding:32px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;max-width:560px;width:100%;">
        <tr><td style="padding:36px 40px 28px;">
          <h1 style="margin:0 0 18px;color:#1a1a1a;font-size:20px;font-weight:600;">New sign-in to TheraLink</h1>
          <p style="margin:0 0 14px;color:#444;font-size:15px;line-height:1.6;">${greeting}</p>
          <p style="margin:0 0 14px;color:#444;font-size:15px;line-height:1.6;">
            We noticed a new sign-in to your TheraLink account from <strong>${device}</strong>.
          </p>
          <p style="margin:0 0 14px;color:#444;font-size:15px;line-height:1.6;">
            If this was you, no action is needed.
          </p>
          <p style="margin:0 0 14px;color:#444;font-size:15px;line-height:1.6;">
            If you don't recognise this sign-in, please change your password immediately and turn on two-step verification from your Profile settings.
          </p>
          <p style="margin:24px 0 0;color:#888;font-size:13px;line-height:1.5;">
            Questions: <a href="mailto:info@theralinkapp.me" style="color:#3a7f5b;">info@theralinkapp.me</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "TheraLink Security <info@theralinkapp.me>",
        to: [email],
        subject: "New sign-in to your TheraLink account",
        html,
      }),
    });

    if (!r.ok) {
      console.error("Resend error:", await r.text());
    }

    return new Response(JSON.stringify({ ok: true, known: false, emailed: r.ok }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("send-new-device-alert error:", err);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
