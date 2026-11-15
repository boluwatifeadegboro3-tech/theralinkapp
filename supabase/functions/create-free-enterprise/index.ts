import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { redactForLog } from "../_shared/log-redact.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Admin free orgs can have up to 10,000 seats
const MAX_ADMIN_SEATS = 10000;

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(redactForLog(details))}` : '';
  console.log(`[CREATE-FREE-ENTERPRISE] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Create admin client for checking roles and creating org
  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    logStep("Function started");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await verifyJwt(req.headers.get('Authorization'));
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id });

    const rl = await checkRateLimit(`create-free-enterprise:user:${user.id}`, 5, 300);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    // Check if user is admin
    const { data: roleData, error: roleError } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (roleError) {
      logStep("Error checking admin role", { error: roleError.message });
      throw new Error("Failed to verify admin status");
    }

    if (!roleData) {
      logStep("User is not an admin", { userId: user.id });
      throw new Error("Only admins can create free organizations");
    }

    logStep("Admin status verified", { userId: user.id });

    // Parse request body
    const { seatCount, orgName, orgType } = await req.json();
    
    if (!seatCount || !orgName || !orgType) {
      throw new Error("Missing required fields: seatCount, orgName, orgType");
    }

    const seatCountNum = parseInt(String(seatCount), 10);
    if (isNaN(seatCountNum) || seatCountNum < 1) {
      throw new Error("Invalid seat count");
    }

    if (seatCountNum > MAX_ADMIN_SEATS) {
      throw new Error(`Seat count exceeds maximum allowed (${MAX_ADMIN_SEATS})`);
    }

    logStep("Creating free organization for admin", { seatCount: seatCountNum, orgName, orgType });

    // Create organization
    const { data: orgData, error: orgError } = await supabaseAdmin
      .from('organizations')
      .insert({
        name: orgName,
        type: orgType,
      })
      .select()
      .single();

    if (orgError) {
      logStep("Error creating organization", { error: orgError.message });
      throw new Error(`Failed to create organization: ${orgError.message}`);
    }

    logStep("Organization created", { orgId: orgData.id });

    // Create license (free for admins - no Stripe IDs)
    const expiresAt = new Date();
    expiresAt.setFullYear(expiresAt.getFullYear() + 100); // Essentially never expires

    const { error: licenseError } = await supabaseAdmin
      .from('organization_licenses')
      .insert({
        organization_id: orgData.id,
        seat_count: seatCountNum,
        used_seats: 0,
        license_type: 'admin_free',
        billing_period: 'free',
        expires_at: expiresAt.toISOString(),
      });

    if (licenseError) {
      logStep("Error creating license", { error: licenseError.message });
      // Cleanup org
      await supabaseAdmin.from('organizations').delete().eq('id', orgData.id);
      throw new Error(`Failed to create license: ${licenseError.message}`);
    }

    logStep("License created", { seatCount: seatCountNum });

    // Add user as admin member
    const { error: memberError } = await supabaseAdmin
      .from('organization_members')
      .insert({
        organization_id: orgData.id,
        user_id: user.id,
        role: 'admin',
      });

    if (memberError) {
      logStep("Error adding member", { error: memberError.message });
      throw new Error(`Failed to add member: ${memberError.message}`);
    }

    logStep("Admin member added");

    // Update user profile with organization
    await supabaseAdmin
      .from('profiles')
      .update({ organization_id: orgData.id })
      .eq('id', user.id);

    logStep("Organization setup complete", { orgId: orgData.id, seatCount: seatCountNum });

    return new Response(JSON.stringify({ 
      success: true,
      organizationId: orgData.id,
      message: "Free organization created successfully for admin"
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
