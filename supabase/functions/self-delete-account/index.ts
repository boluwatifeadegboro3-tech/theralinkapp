import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { verifyJwt } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const rl = await checkRateLimit(`self-delete:${ipPrefixFromRequest(req)}`, 5, 60);
  if (!rl.allowed) {
    return new Response(JSON.stringify({ error: "Too many requests" }), {
      status: 429,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify caller identity via JWT signature validation
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user: caller }, error: authError } = await verifyJwt(req.headers.get('Authorization'));
    if (authError || !caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = caller.id;

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Log the self-deletion (non-blocking)
    try {
      await adminClient.from("audit_logs").insert({
        table_name: "auth.users",
        operation: "SELF_DELETE",
        record_id: userId,
        user_id: userId,
        details: { action: "self_account_deletion", timestamp: new Date().toISOString() },
      });
    } catch (_auditErr) {
      // Don't block deletion if audit logging fails
    }

    // Notify the person their account is gone (before the auth user disappears).
    try {
      const email = (caller as any)?.email as string | undefined;
      if (email) {
        const { data: prof } = await adminClient.from('profiles').select('nickname').eq('id', userId).maybeSingle();
        await invokeAppEmail({
          headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
            templateName: 'account-deleted',
            recipientEmail: email,
            idempotencyKey: `account-deleted-${userId}`,
            templateData: { name: (prof as any)?.nickname || 'there' },
          },
        });
      }
    } catch (_emailErr) {
      // Never block deletion on email delivery.
    }

    // Revoke every active session before removing personal data so other
    // devices lose access immediately instead of waiting for token expiry.
    const accessToken = authHeader.replace(/^Bearer\s+/i, '');
    const { error: signOutError } = await adminClient.auth.admin.signOut(accessToken, 'global');
    if (signOutError) {
      return new Response(JSON.stringify({ error: "Could not securely end all sessions" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Clean up all user data from tables without FK cascade
    await adminClient.rpc('cleanup_user_data', { target_user_id: userId });

    // Delete the user via admin API (cascades profiles + FK-linked tables)
    const { error } = await adminClient.auth.admin.deleteUser(userId);
    if (error) {
      return new Response(JSON.stringify({ error: "Internal server error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
