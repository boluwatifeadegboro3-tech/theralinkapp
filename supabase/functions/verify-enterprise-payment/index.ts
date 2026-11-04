import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { verifyJwt } from "../_shared/auth.ts";
import { rememberStripeCustomerId } from "../_shared/stripe-customer.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[VERIFY-ENTERPRISE-PAYMENT] ${step}${detailsStr}`);
};

// Stripe's Basil API version (2025-03-31+) removed current_period_end/start
// from the top-level Subscription object - it now only lives per item. We
// never mix billing intervals on one subscription, so the first item's
// value is the subscription's period end.
function subscriptionPeriodEnd(subscription: Stripe.Subscription): number | undefined {
  return subscription.items.data[0]?.current_period_end;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Use service role key for database writes
  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await verifyJwt(req.headers.get('Authorization'));
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.id) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id });

    const rl = await checkRateLimit(`verify-enterprise-payment:user:${user.id}`, 10, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    // Parse request body
    const { sessionId } = await req.json();
    if (!sessionId) throw new Error("Missing sessionId");
    logStep("Verifying session", { sessionId });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Retrieve the checkout session
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["subscription"],
    });

    if (session.payment_status !== "paid" || session.status !== "complete" || session.mode !== "subscription") {
      throw new Error("Payment not completed");
    }
    const sub = session.subscription as Stripe.Subscription | null;
    if (!sub || !["active", "trialing"].includes(sub.status)) {
      throw new Error("Subscription not active");
    }
    // A paid session can only ever be fulfilled once.
    const { data: alreadyUsed } = await supabaseAdmin
      .from("organization_licenses")
      .select("id")
      .eq("stripe_subscription_id", sub.id)
      .maybeSingle();
    if (alreadyUsed) {
      return new Response(JSON.stringify({ error: "This payment has already been used" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 409,
      });
    }
    logStep("Payment verified", { paymentStatus: session.payment_status });

    // Extract organization details from metadata
    const metadata = session.metadata;
    if (!metadata) throw new Error("No metadata found in session");

    const orgName = metadata.org_name;
    const orgType = metadata.org_type;
    const seatCount = parseInt(metadata.seat_count, 10);
    if (!orgName || !Number.isFinite(seatCount) || seatCount < 1 || seatCount > 100000) {
      throw new Error("Invalid checkout metadata");
    }
    const userId = metadata.user_id;

    // Verify the user making the request matches the payment
    if (!userId || userId !== user.id || sub.metadata?.user_id && sub.metadata.user_id !== user.id) {
      throw new Error("User mismatch: this payment was made by a different user");
    }

    logStep("Extracted metadata", { orgName, orgType, seatCount, userId });

    // Check if organization already exists for this user (prevent duplicate creation)
    const { data: existingMember } = await supabaseAdmin
      .from("organization_members")
      .select("organization_id")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    if (existingMember) {
      logStep("User already has an organization", { organizationId: existingMember.organization_id });
      return new Response(JSON.stringify({ 
        success: true, 
        organizationId: existingMember.organization_id,
        message: "Organization already exists"
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Create organization
    const { data: org, error: orgError } = await supabaseAdmin
      .from("organizations")
      .insert({
        name: orgName,
        type: orgType,
      })
      .select()
      .single();

    if (orgError) throw new Error(`Failed to create organization: ${orgError.message}`);
    logStep("Organization created", { organizationId: org.id });

    // Add user as admin member. A partial unique index on
    // (user_id) WHERE role='admin' makes this the atomicity boundary: a
    // concurrent duplicate call (double-tap, reloaded success page) will
    // fail here with a unique violation instead of creating a second org.
    const { error: memberError } = await supabaseAdmin
      .from("organization_members")
      .insert({
        organization_id: org.id,
        user_id: user.id,
        role: "admin",
      });

    if (memberError) {
      if (memberError.code === "23505") {
        logStep("Concurrent request already created an org for this user; cleaning up duplicate", { orphanedOrgId: org.id });
        await supabaseAdmin.from("organizations").delete().eq("id", org.id);
        const { data: winner } = await supabaseAdmin
          .from("organization_members")
          .select("organization_id")
          .eq("user_id", user.id)
          .eq("role", "admin")
          .single();
        return new Response(JSON.stringify({
          success: true,
          organizationId: winner?.organization_id,
          message: "Organization already exists",
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }
      throw new Error(`Failed to add admin member: ${memberError.message}`);
    }
    logStep("Admin member added");

    // Update user profile with organization
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({ organization_id: org.id })
      .eq("id", user.id);

    if (profileError) {
      logStep("Warning: Failed to update profile", { error: profileError.message });
    }

    // Get subscription details for license
    const subscription = session.subscription as Stripe.Subscription;
    const periodEnd = subscription ? subscriptionPeriodEnd(subscription) : undefined;
    const subscriptionEndDate = periodEnd
      ? new Date(periodEnd * 1000).toISOString()
      : null;

    // Get customer ID from session
    const customerId = session.customer as string;

    // Create organization license with customer ID
    const { error: licenseError } = await supabaseAdmin
      .from("organization_licenses")
      .insert({
        organization_id: org.id,
        seat_count: seatCount,
        used_seats: 0,
        license_type: "standard",
        billing_period: "monthly",
        stripe_subscription_id: subscription?.id || null,
        stripe_customer_id: customerId,
        expires_at: subscriptionEndDate,
      });

    if (licenseError) throw new Error(`Failed to create license: ${licenseError.message}`);
    logStep("License created", { seatCount, subscriptionId: subscription?.id, customerId });

    if (customerId) {
      await rememberStripeCustomerId(supabaseAdmin, user.id, customerId);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      organizationId: org.id,
      message: "Organization created successfully"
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
