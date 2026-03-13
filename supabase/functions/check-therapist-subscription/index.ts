import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-THERAPIST-SUBSCRIPTION] ${step}${detailsStr}`);
};

// Product ID to tier mapping
const PRODUCT_TIERS: Record<string, string> = {
  'prod_TqQ8sgVQ7JrpcQ': 'starter', // Starter Monthly
  'prod_TqQ8E0VpYvYqEn': 'starter', // Starter Annual
  'prod_TqQ9Q1InPuMjsq': 'pro',     // Pro Monthly
  'prod_TqQ91JNT5eCWqo': 'pro',     // Pro Annual
};

const TIER_LIMITS: Record<string, number> = {
  free: 3,
  starter: 10,
  pro: 50,
  enterprise: 999999,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    logStep("Authorization header found");

    const token = authHeader.replace("Bearer ", "");

    // Use getClaims() for local JWT validation (works with Lovable Cloud ES256 JWTs)
    // getUser() fails because it does a server-side session lookup (session_not_found)
    const authClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false } }
    );
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      throw new Error(`Authentication error: ${claimsError?.message ?? "Invalid token"}`);
    }
    const userId = claimsData.claims.sub;
    const userEmail = claimsData.claims.email as string | undefined;
    if (!userId || !userEmail) throw new Error("User not authenticated or email not available");
    logStep("User authenticated via claims", { userId, email: userEmail });

    // Service role client for DB operations
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Get current client count from database
    const { data: clientCountData } = await supabaseClient.rpc('get_therapist_client_count', {
      p_therapist_id: user.id
    });
    const currentClientCount = clientCountData || 0;
    logStep("Current client count", { currentClientCount });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    if (customers.data.length === 0) {
      logStep("No Stripe customer found, returning free tier");
      
      // Upsert free tier to database
      await supabaseClient
        .from('therapist_subscriptions')
        .upsert({
          therapist_id: user.id,
          tier: 'free',
          client_limit: TIER_LIMITS.free,
          status: 'active',
        }, { onConflict: 'therapist_id' });

      return new Response(JSON.stringify({
        subscribed: false,
        tier: 'free',
        clientLimit: TIER_LIMITS.free,
        currentClientCount,
        subscriptionEnd: null,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    // Check for therapist-specific subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 10,
    });

    // Find therapist subscription
    let therapistSubscription = null;
    let tier = 'free';
    let subscriptionEnd = null;

    for (const sub of subscriptions.data) {
      const productId = sub.items.data[0]?.price?.product as string;
      if (PRODUCT_TIERS[productId]) {
        therapistSubscription = sub;
        tier = PRODUCT_TIERS[productId];
        subscriptionEnd = new Date(sub.current_period_end * 1000).toISOString();
        logStep("Found therapist subscription", { 
          subscriptionId: sub.id, 
          productId, 
          tier,
          endDate: subscriptionEnd 
        });
        break;
      }
    }

    const clientLimit = TIER_LIMITS[tier] || TIER_LIMITS.free;
    const subscribed = therapistSubscription !== null;

    // Update database with subscription info
    await supabaseClient
      .from('therapist_subscriptions')
      .upsert({
        therapist_id: user.id,
        tier,
        client_limit: clientLimit,
        stripe_customer_id: customerId,
        stripe_subscription_id: therapistSubscription?.id || null,
        current_period_end: subscriptionEnd,
        status: subscribed ? 'active' : 'inactive',
      }, { onConflict: 'therapist_id' });

    logStep("Subscription check complete", { subscribed, tier, clientLimit });

    return new Response(JSON.stringify({
      subscribed,
      tier,
      clientLimit,
      currentClientCount,
      subscriptionEnd,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in check-therapist-subscription", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
