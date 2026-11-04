import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify caller is admin
    const authHeader = req.headers.get("Authorization")!;
    const callerClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await verifyJwt(req.headers.get('Authorization'));
    if (!caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rl = await checkRateLimit(`delete-user-account:user:${caller.id}`, 5, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    // Check admin role
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", caller.id)
      .eq("role", "admin")
      .single();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Admin role required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { userId } = await req.json();
    if (!userId) {
      return new Response(JSON.stringify({ error: "userId is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Prevent self-deletion
    if (userId === caller.id) {
      return new Response(JSON.stringify({ error: "Cannot delete your own account" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Log the deletion (non-blocking)
    try {
      await adminClient.from("audit_logs").insert({
        table_name: "auth.users",
        operation: "ADMIN_DELETE",
        record_id: userId,
        user_id: caller.id,
        details: { action: "account_deletion", target_user_id: userId, timestamp: new Date().toISOString() },
      });
    } catch (_auditErr) {
      // Don't block deletion if audit logging fails
    }

    // Notify the person their account is gone (before the auth user disappears).
    try {
      const { data: target } = await adminClient.auth.admin.getUserById(userId);
      const email = target?.user?.email;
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

    // Clean up all user data from tables without FK cascade
    await adminClient.rpc('cleanup_user_data', { target_user_id: userId });

    // Delete the user (cascades profiles + FK-linked tables)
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
