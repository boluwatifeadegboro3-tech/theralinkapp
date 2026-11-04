import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[ENTERPRISE-BILLING-PORTAL] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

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

    const rl = await checkRateLimit(`enterprise-billing-portal:user:${user.id}`, 10, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    // Parse request body
    const { organizationId } = await req.json();
    if (!organizationId) throw new Error("Missing organizationId");
    logStep("Processing request", { organizationId });

    // Verify user is org admin
    const { data: memberData, error: memberError } = await supabaseAdmin
      .from("organization_members")
      .select("role")
      .eq("organization_id", organizationId)
      .eq("user_id", user.id)
      .single();

    if (memberError || !memberData) {
      throw new Error("User is not a member of this organization");
    }

    if (memberData.role !== "admin") {
      throw new Error("Only organization admins can access billing");
    }
    logStep("User verified as org admin");

    // Get license with Stripe customer ID
    const { data: licenseData, error: licenseError } = await supabaseAdmin
      .from("organization_licenses")
      .select("stripe_customer_id, stripe_subscription_id")
      .eq("organization_id", organizationId)
      .single();

    if (licenseError || !licenseData) {
      throw new Error("No license found for this organization");
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    let customerId = licenseData.stripe_customer_id;

    // If no customer ID, try to find by subscription
    if (!customerId && licenseData.stripe_subscription_id) {
      const subscription = await stripe.subscriptions.retrieve(licenseData.stripe_subscription_id);
      customerId = subscription.customer as string;

      // Store the customer ID for future use
      await supabaseAdmin
        .from("organization_licenses")
        .update({ stripe_customer_id: customerId })
        .eq("organization_id", organizationId);
      
      logStep("Retrieved and stored customer ID from subscription", { customerId });
    }

    if (!customerId) {
      throw new Error("No Stripe customer found for this organization. Please contact support.");
    }

    // Create billing portal session
    const ALLOWED_ORIGINS = new Set(["https://theralinkapp.me", "https://www.theralinkapp.me", "https://theralinkapp.lovable.app"]);
    const reqOrigin = req.headers.get("origin") ?? "";
    const safeOrigin = ALLOWED_ORIGINS.has(reqOrigin) ? reqOrigin : "https://theralinkapp.me";
    const returnUrl = `${safeOrigin}/enterprise`;
    
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });

    logStep("Billing portal session created", { url: session.url });

    return new Response(JSON.stringify({ url: session.url }), {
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
