// Records that someone typed a valid email into the signup form, so a
// one-time reminder can be sent later if they never finish creating an
// account. Called fire-and-forget from the client (src/pages/Auth.tsx) —
// errors here must never surface to or block the person signing up.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  // Always a generic ok response, even on validation failure / rate limit /
  // an email that already has an account — this must never become an
  // account-enumeration oracle, and must never block or error out the
  // signup form it's silently observing.
  const ok = () => new Response(JSON.stringify({ ok: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

  try {
    const ipPrefix = ipPrefixFromRequest(req);
    const rl = await checkRateLimit(`record-partial-signup:${ipPrefix}`, 10, 600);
    if (!rl.allowed) return ok();

    const body = await req.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase().slice(0, 254) : "";
    if (!email || !EMAIL_RE.test(email)) return ok();

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Already has an account — nothing to remind them to finish.
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id")
      .ilike("email", email)
      .maybeSingle();
    if (existingProfile) return ok();

    // Real upsert (ON CONFLICT (email) DO UPDATE SET email=.., last_entered_at=..)
    // so concurrent calls can't race into a duplicate-key error. Only the
    // listed columns are touched on conflict — first_entered_at (when they
    // first showed intent) and reminder_sent_at (so a second visit doesn't
    // trigger a second email once one has already gone out) are left alone.
    await supabase
      .from("pending_signups")
      .upsert({ email, last_entered_at: new Date().toISOString() }, { onConflict: "email" });

    return ok();
  } catch (e) {
    console.error("record-partial-signup error", e);
    return ok();
  }
});
